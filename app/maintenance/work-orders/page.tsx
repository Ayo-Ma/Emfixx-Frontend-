import { WorkOrdersApi } from "../../components/org/libs/endpoints";

const res = await WorkOrdersApi.list({ pageNumber: 1, pageSize: 10 });
console.log(res.data.items);
