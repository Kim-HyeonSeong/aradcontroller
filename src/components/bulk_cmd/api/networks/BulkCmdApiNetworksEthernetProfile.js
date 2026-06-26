import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/networks/ethernet/profile';

export async function showEthProfileAll() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/all');
    if (response.data) {
      console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      ret.data = response.data;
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

export async function showEthProfileOne(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/' + String(info.profile_id));
    if (response.data) {
      console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      ret.data = response.data;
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

export async function modifyEthProfile(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/' + String(info.profile_id),
      info.data
    );
    if (response.data) {
      // console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function mapEthProfileServer(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/' + String(info.profile_id) + '/' + String(info.eth_id)
    );
    if (response.data) {
      // console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}
