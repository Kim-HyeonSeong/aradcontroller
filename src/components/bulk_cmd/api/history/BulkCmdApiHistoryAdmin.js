import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/history';

export async function showHistoryAdmin(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let base = null;
  if (info.type === 'SGW') {
    base = API_URL + '/gtw';
  } else if (info.type === 'VN') {
    base = API_URL + '/vr';
  } else if (info.type === 'VNG') {
    base = API_URL + '/vr_group';
  } else if (info.type === 'ACC_USER') {
    base = API_URL + '/usr_acnt';
  } else if (info.type === 'DVC') {
    base = API_URL + '/device';
  } else if (info.type === 'DVCFW') {
    base = API_URL + '/dev_firm';
  } else if (info.type === 'ACC_ADMIN') {
    base = API_URL + '/admin_account';
  } else if (info.type === 'SYSTEM') {
    base = API_URL + '/system_setting';
  } else if (info.type === 'AGENT') {
    base = API_URL + '/agent';
  } else {
    ret.msg = 'Brief Invalid Type: ' + String(info.type);
    return ret;
  }

  const params = new URLSearchParams();
  params.append('page_num', String(info.page));
  params.append('page_size', String(info.search.rowsPerPage));
  params.append('start_date', String(info.search.dateFrom));
  params.append('end_date', String(info.search.dateTo));
  if (info.search.evtType !== CstDef.ADMIN_HIS_EVT_ALL) {
    params.append('event_type', String(info.search.evtType));
  }
  let addr = `${base}?${params.toString()}`;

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
