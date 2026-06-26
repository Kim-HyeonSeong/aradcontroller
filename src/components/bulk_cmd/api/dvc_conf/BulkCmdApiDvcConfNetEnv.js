import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/device/config/net_env';

export async function showDvcConfNetEnv(info) {

    let ret = {
        result: CstDef.BULK_PROC_FAIL,
        msg: '',
        data: null,
    };
  
    const params = new URLSearchParams();
    params.append('dvc_id', String(info.dvc_id));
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
  
export async function modifyDvcConfNetEnv(info) {
    console.log(info);
    let ret = {
        result: CstDef.BULK_PROC_FAIL,
        msg: '',
    };
  
    try {
        const response = await api.put(API_URL, info.data);
        if (response.data) {
            console.log(response.data);
            ret.data = response.data['message'];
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