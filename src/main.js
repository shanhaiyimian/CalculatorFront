import Vue from "vue";
import App from "./App.vue";
import Alert from "element-ui/lib/alert";
import Button from "element-ui/lib/button";
import Card from "element-ui/lib/card";
import Checkbox from "element-ui/lib/checkbox";
import Col from "element-ui/lib/col";
import Dialog from "element-ui/lib/dialog";
import Divider from "element-ui/lib/divider";
import Form from "element-ui/lib/form";
import FormItem from "element-ui/lib/form-item";
import Input from "element-ui/lib/input";
import InputNumber from "element-ui/lib/input-number";
import Menu from "element-ui/lib/menu";
import MenuItem from "element-ui/lib/menu-item";
import MenuItemGroup from "element-ui/lib/menu-item-group";
import Progress from "element-ui/lib/progress";
import Row from "element-ui/lib/row";
import Table from "element-ui/lib/table";
import TableColumn from "element-ui/lib/table-column";
import Tag from "element-ui/lib/tag";
import Upload from "element-ui/lib/upload";
import Message from "element-ui/lib/message";
import MessageBox from "element-ui/lib/message-box";
import "element-ui/lib/theme-chalk/base.css";
import "element-ui/lib/theme-chalk/alert.css";
import "element-ui/lib/theme-chalk/button.css";
import "element-ui/lib/theme-chalk/card.css";
import "element-ui/lib/theme-chalk/checkbox.css";
import "element-ui/lib/theme-chalk/col.css";
import "element-ui/lib/theme-chalk/dialog.css";
import "element-ui/lib/theme-chalk/divider.css";
import "element-ui/lib/theme-chalk/form.css";
import "element-ui/lib/theme-chalk/form-item.css";
import "element-ui/lib/theme-chalk/input.css";
import "element-ui/lib/theme-chalk/input-number.css";
import "element-ui/lib/theme-chalk/menu.css";
import "element-ui/lib/theme-chalk/menu-item.css";
import "element-ui/lib/theme-chalk/menu-item-group.css";
import "element-ui/lib/theme-chalk/progress.css";
import "element-ui/lib/theme-chalk/row.css";
import "element-ui/lib/theme-chalk/table.css";
import "element-ui/lib/theme-chalk/table-column.css";
import "element-ui/lib/theme-chalk/tag.css";
import "element-ui/lib/theme-chalk/upload.css";
import "element-ui/lib/theme-chalk/message.css";
import "element-ui/lib/theme-chalk/message-box.css";
import router from "./router";

Vue.config.productionTip = false;
[
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Dialog,
  Divider,
  Form,
  FormItem,
  Input,
  InputNumber,
  Menu,
  MenuItem,
  MenuItemGroup,
  Progress,
  Row,
  Table,
  TableColumn,
  Tag,
  Upload,
].forEach((component) => Vue.use(component));
Vue.prototype.$message = Message;
Vue.prototype.$confirm = MessageBox.confirm;

new Vue({
  router,
  render: (h) => h(App),
}).$mount("#app");
