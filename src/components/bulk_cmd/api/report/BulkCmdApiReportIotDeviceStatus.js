import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/report/idevice_status';

export async function showReportIotStatus(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
    id: null,
  };

  let addr = null;
  if (info.type === 'TOTAL') {
    addr = API_URL + '/total';
  } else if (info.type === 'CHART') {
    let base = API_URL + '/idevice_count';
    const params = new URLSearchParams();
    params.append('start_date', String(info.search.dateFrom));
    params.append('end_date', String(info.search.dateTo));
    addr = `${base}?${params.toString()}`;
  } else if (info.type === 'COUNT') {
    addr = API_URL + '/count';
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
