"""RAG upload contract check; uses temporary files and in-memory doubles only."""
import ast
import asyncio
import tempfile
import time
import uuid
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

ROOT = Path(__file__).resolve().parents[1]


def load_definition(filename, name, namespace):
    # Execute the real definitions without importing model/database dependencies.
    path = ROOT / "rag-server" / filename
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    definition = next(node for node in tree.body if getattr(node, "name", None) == name)
    definition.decorator_list = []
    exec(compile(ast.Module(body=[definition], type_ignores=[]), str(path), "exec"), namespace)
    return namespace[name]


class HTTPError(Exception):
    def __init__(self, status_code, detail):
        super().__init__(detail)
        self.status_code = status_code


async def check():
    engine_type = load_definition("rag_engine.py", "RAGEngine", {
        "Path": Path, "uuid": uuid, "time": time,
    })
    engine = engine_type.__new__(engine_type)
    engine.collection = Mock(spec=["add"])
    engine._meta_collection = Mock(spec=["add", "count"])
    engine._meta_collection.count.return_value = 7
    engine.embed_fn = SimpleNamespace(embed=lambda texts: [[0.0] for _ in texts])

    with tempfile.TemporaryDirectory(prefix="calculator-rag-check-") as temp_dir:
        namespace = {
            "Path": Path, "UploadFile": object, "File": lambda _: None,
            "HTTPException": HTTPError, "rag_engine": engine,
            "KNOWLEDGE_DIR": Path(temp_dir), "ALLOWED_EXTENSIONS": {".txt", ".md", ".pdf"},
        }
        upload = load_definition("main.py", "upload_file", namespace)
        content = ("甲" * 1300).encode("utf-8")
        file = SimpleNamespace(filename="sample.txt", read=AsyncMock(return_value=content))
        result = await upload(file)
        assert result == {
            "message": "文件 sample.txt 导入成功", "doc_id": result["doc_id"], "chunks": 3,
        }
        uuid.UUID(result["doc_id"])
        assert (Path(temp_dir) / file.filename).read_bytes() == content
        stored = engine.collection.add.call_args.kwargs
        assert stored["ids"] == [f'{result["doc_id"]}_{i}' for i in range(3)]
        assert len(stored["documents"]) == result["chunks"]
        metadata = engine._meta_collection.add.call_args.kwargs
        assert metadata["ids"] == [result["doc_id"]]
        assert metadata["metadatas"][0]["chunks"] == result["chunks"]
        assert engine.count_documents() == 7
        engine._meta_collection.count.assert_called_once_with()

        for filename, data, status in [("empty.txt", b" ", 500), ("invalid.exe", b"x", 400)]:
            engine.collection.reset_mock()
            try:
                await upload(SimpleNamespace(filename=filename, read=AsyncMock(return_value=data)))
            except HTTPError as error:
                assert error.status_code == status
            else:
                raise AssertionError(f"Expected HTTP {status}")
            engine.collection.add.assert_not_called()

    print("PASS: upload JSON, chunk count, document count, empty/invalid upload handling")


if __name__ == "__main__":
    asyncio.run(check())
