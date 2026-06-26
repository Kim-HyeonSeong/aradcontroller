import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/dashboard';

export async function showDashboardBrief(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
    id: null,
  };

  let addr = null;
  if (info.type === 'SGW') {
    addr = API_URL + '/sgw_brief_total';
  } else if (info.type === 'DVC') {
    addr = API_URL + '/device_brief_total';
  } else if (info.type === 'DVCG') {
    addr = API_URL + '/device_brief_group/id/' + String(info.id);
  } else {
    ret.msg = 'Brief Invalid Type: ' + String(info.type);
    return ret;
  }

  try {
    const response = await api.get(addr);
    if (response.data) {
      console.log(info.type, response.data);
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
