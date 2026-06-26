import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/report/sgw_status';

export async function showReportSgwStatus(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
    id: null,
  };

  let addr = null;
  if (info.type === 'TOTAL') {
    addr = API_URL + '/total';
  } else {
    ret.msg = 'Invalid Type: ' + String(info.type);
    return ret;
  }
  try {
    const response = await api.get(addr);
    if (response.data) {
      console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      ret.data = response.data['message'];
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response);
    ret.msg = error.response.data;
    return ret;
  }
}
