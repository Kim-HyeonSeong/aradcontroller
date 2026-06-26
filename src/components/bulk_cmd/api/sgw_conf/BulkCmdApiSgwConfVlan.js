import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/sgw/config/vlan';
const API_MBR_URL = '/api/v1/sgw/config/vlan_member';

export async function showSgwConfVlan(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  const params = new URLSearchParams();
  params.append('gtw_id', String(info.sgw_id));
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
    const errData = error.response?.data;
    if (typeof errData === 'string') {
      ret.msg = errData;
    } else if (errData && typeof errData === 'object') {
      ret.msg = errData.message || JSON.stringify(errData);
    } else {
      ret.msg = error.message || '요청 실패';
    }
    return ret;
  }
}

export async function modifySgwConfVlan(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  const params = new URLSearchParams();
  params.append('gtw_id', String(info.sgw_id));
  let addr = `${API_URL}?${params.toString()}`;

  try {
    const response = await api.put(addr, info.data);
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
    ret.msg = error.response.data;
    return ret;
  }
}

export async function showSgwConfVlanMbr(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  const params = new URLSearchParams();
  params.append('gtw_id', String(info.sgw_id));
  params.append('vlan_id', String(info.vlan_id));
  let addr = `${API_MBR_URL}?${params.toString()}`;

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

export async function modifySgwConfVlanMbr(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  const params = new URLSearchParams();
  params.append('gtw_id', String(info.sgw_id));
  let addr = `${API_MBR_URL}?${params.toString()}`;

  try {
    const response = await api.put(addr, info.data);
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
    ret.msg = error.response.data;
    return ret;
  }
}
