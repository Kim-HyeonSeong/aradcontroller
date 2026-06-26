import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/sgw';

export async function showSgwAll() {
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

export async function showSgwDef() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/default');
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

export async function showSgwMapVn(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/id/' + String(info.sgw_id) + '/vr_assigned'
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

export async function showSgwUnmapVn() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/vr_not_assigned');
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

export async function showSgwNew() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/new');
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

export async function existSgwId(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/id/' + String(info.sgw_id) + '/exists'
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
    // ret.msg = error.response.data;
    ret.msg = error.response.data['message'];
    return ret;
  }
}

export async function existSgwDvcId(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/id/' + String(info.dvc_id) + '/existdevice'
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
    // ret.msg = error.response.data;
    ret.msg = error.response.data['message'];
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

export async function exportSgw() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  const response = await api.get(API_URL + '/export', {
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
      let fileName = `sgw_${date}.xlsx`; // 기본 파일 이름 설정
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

export async function createSgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(API_URL+'/', info.data);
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

export async function deleteSgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.delete(API_URL + '/id/' + String(info.sgw_id));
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

export async function modifySgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.sgw_id),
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
    console.log(error.response);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function copySgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(
      API_URL + '/copy/id/' + String(info.sgw_id) + '/name/' + String(info.data.name),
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
    console.log(error.response);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function enableSgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  let addr = '';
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

export async function loginSgw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  let addr = '';
  if (info.flag) {
    addr = API_URL + '/status/login';
  } else {
    addr = API_URL + '/status/logout';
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
    console.log(error.response);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function mapSgwVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(API_URL + '/map_vr', info.data);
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

export async function unmapSgwVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(API_URL + '/unmap_vr', info.data);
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

export async function lookupRegSgw(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(API_URL + '/reg', info.data);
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
