import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/sgw/config/intf';

export async function showSgwConfIntf(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let intf_type = null;
  if (info.intf_type === 'physical') {
    intf_type = 1;
  } else if (info.intf_type === 'tunnel') {
    intf_type = 2;
  } else if (info.intf_type === 'vlan') {
    intf_type = 3;
  } else if (info.intf_type === 'agg') {
    intf_type = 4;
  }

  const params = new URLSearchParams();
  params.append('gtw_id', String(info.sgw_id));
  params.append('intf_type', String(intf_type));
  let addr = `${API_URL}?${params.toString()}`;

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

export async function modifySgwConfIntf(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(API_URL, info.data);
    if (response.data) {
      // console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}
