import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/idevice';

export async function showIotAll() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL+'/');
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

export async function showIotOne(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/id/' + String(info.iot_id));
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

export async function showIotMapDvc(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/in_use/id/' + String(info.dvc_id)
    );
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

export async function showIotUnmapDvc() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  try {
    const response = await api.get(API_URL + '/not_in_use');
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

export async function existIotName(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let addr = null;
  let base = API_URL + '/exist/name';
  const params = new URLSearchParams();
  if (info.iot_id != null) {
    params.append('id', String(info.iot_id));
  }
  params.append('name', String(info.iot_name));
  addr = `${base}?${params.toString()}`;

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

export async function existIotIp(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let addr = null;
  let base = API_URL + '/exist/network';
  const params = new URLSearchParams();
  params.append('ip', String(info.ip));
  params.append('netmask', String(info.prefix));
  addr = `${base}?${params.toString()}`;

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

export async function createIot(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    iot_id: '',
  };
  try {
    const response = await api.post(API_URL+'/', info.data);
    if (response.data) {
      console.log(response.data);
      var recvData = response.data;
      if (recvData != null) {
        ret.result = CstDef.BULK_PROC_SUCCESS;
        ret.msg = 'Iot 디바이스 ID: ' + String(recvData.id);
        ret.iot_id = String(recvData.id);
      }
      return ret;
    } else {
      console.log('failed to set data');
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function deleteIot(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.delete(API_URL + '/id/' + String(info.iot_id));
    if (response.data) {
      // console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      console.log('failed to set data');
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function modifyIot(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.iot_id),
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

export async function enableIot(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  let addr = null;
  if (info.flag) {
    addr = API_URL + '/enable';
  } else {
    addr = API_URL + '/disable';
  }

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
    if (
      error &&
      error.response &&
      error.response.status === 500 &&
      error.response.data.message &&
      error.response.data.message.id_list
    ) {
      ret.msg = error.response.data.message;
    }
    return ret;
  }
}

export async function mapIoTtoVr(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.iot_id) + '/vr_map',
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

export async function mapIotVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.iot_id) + '/vr_map',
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

export async function showIotBsmCfg(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  const params = new URLSearchParams();
  params.append('page_num', String(info.addr_params.page_info.page));
  params.append('page_size', String(info.addr_params.page_info.rowsPerPage));

  if (info.addr_params.sort_type === 1) {
    params.append('sort_field', String('dvc_nm'));
  } else if (info.addr_params.sort_type === 2) {
    params.append('sort_field', String('dvc_coa'));
  } else if (info.addr_params.sort_type === 3) {
    params.append('sort_field', String('use_block_steal_mac'));
  }
  if (info.addr_params.sort_type !== 0) {
    if (info.addr_params.sort_dir) {
      params.append('sort_direction', String('asc'));
    } else {
      params.append('sort_direction', String('desc'));
    }
  }
  if (info.addr_params.filter !== '') {
    params.append('search_keyword', String(info.addr_params.filter));
  }

  let base_addr = String(API_URL) + '/block_steal_mac/config';
  let addr = `${base_addr}?${params.toString()}`;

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

export async function modifyIotBsmCfg(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.put(
      API_URL + '/block_steal_mac/block_config',
      info.data
    );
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

export async function showIotBsmSts(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  const params = new URLSearchParams();
  params.append('page_num', String(info.addr_params.page_info.page));
  params.append('page_size', String(info.addr_params.page_info.rowsPerPage));
  if (info.addr_params.sort_type === 1) {
    params.append('sort_field', String('hostname'));
  } else if (info.addr_params.sort_type === 2) {
    params.append('sort_field', String('ip_int'));
  } else if (info.addr_params.sort_type === 3) {
    params.append('sort_field', String('dvc_nm'));
  } else if (info.addr_params.sort_type === 4) {
    params.append('sort_field', String('block_sts'));
  }
  if (info.addr_params.sort_type !== 0) {
    if (info.addr_params.sort_dir) {
      params.append('sort_direction', String('asc'));
    } else {
      params.append('sort_direction', String('desc'));
    }
  }
  if (info.addr_params.filter !== '') {
    params.append('search_keyword', String(info.addr_params.filter));
  }

  let base_addr = String(API_URL) + '/block_steal_mac/status';
  let addr = `${base_addr}?${params.toString()}`;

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

export async function unlockIotBsm(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.put(
      API_URL + '/block_steal_mac/unblock',
      info.data
    );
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

const getCurrentDateFormatted = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
};

export async function downloadIotBsmTemplate() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  const response = await api.get(API_URL + '/block_steal_mac/excel_template', {
    withCredential: true,
    header: { 'Content-Type': 'application/json' },
    responseType: 'blob',
  });
  try {
    if (response.data) {
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const fileObjectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileObjectUrl;
      link.style.display = 'none';

      // 파일 이름 추출 로직 수정
      const disposition = response.headers['content-disposition'];
      const date = getCurrentDateFormatted();
      let fileName = `Block-Steal-Mac-Setting-template.xlsx`; // 기본 파일 이름 설정
      if (disposition) {
          const filenameMatch = disposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;'"\n]*)['"]?;?/i);
          if (filenameMatch[1]) {
          fileName = decodeURIComponent(filenameMatch[1]);
          }
      }
      
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileObjectUrl);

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

export async function exportIotBsmCfg() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  const response = await api.get(API_URL + '/block_steal_mac/export', {
    withCredential: true,
    header: { 'Content-Type': 'application/json' },
    responseType: 'blob',
  });
  try {
    if (response.data) {
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const fileObjectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileObjectUrl;
      link.style.display = 'none';

      // 파일 이름 추출 로직 수정
      const disposition = response.headers['content-disposition'];
      const date = getCurrentDateFormatted();
      let fileName = `block_steal_mac_config_${date}.xlsx`; // 기본 파일 이름 설정
      if (disposition) {
          const filenameMatch = disposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;'"\n]*)['"]?;?/i);
          if (filenameMatch[1]) {
          fileName = decodeURIComponent(filenameMatch[1]);
          }
      }
      
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileObjectUrl);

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

export async function showIotMacFilterSts(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/mac_filter/mac_addr_status/id/' + String(info.dvc_id)
    );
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
export async function deleteIotMacFilterSts(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  console.log(info.data);
  try {
    const response = await api.delete(
      API_URL + '/mac_filter/mac_addr_status/id/' + String(info.dvc_id),
      {
        data: {
          mac_filter_id_list: info.data.mac_filter_id_list,
        },
        // headers: {
        //   'Content-Type': 'application/json',
        //   Authorization: 'Bearer mytoken',
        // },
      }
    );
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
export async function showIotMacFilterCfg(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/mac_filter/setting/id/' + String(info.dvc_id)
    );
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
export async function modifyIotMacFilterCfg(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  console.log(info.data);
  try {
    const response = await api.put(
      API_URL + '/mac_filter/setting/id/' + String(info.dvc_id),
      info.data
    );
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