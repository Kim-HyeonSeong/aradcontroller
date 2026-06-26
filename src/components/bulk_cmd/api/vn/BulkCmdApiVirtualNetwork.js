import { api, api_wo_to } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/vr';

export async function showVnAll() {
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

export async function showVnOne(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/id/' + String(info.vn_id));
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

export async function showVnDef() {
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
    ret.msg = error.response.data;
    return ret;
  }
}

export async function showVnNew() {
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

export async function showVnMapVng(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.post(API_URL + '/get_vr_in_groups', info.data);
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

export async function showVnMapDvc(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.post(
      API_URL + '/get_device_use_vr/id/' + String(info.dvc_id)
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

export async function existVnId(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(
      API_URL + '/id/' + String(info.vn_id) + '/exist'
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

export async function exportVn() {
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
      let fileName = `vn_${date}.xlsx`; // 기본 파일 이름 설정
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

export async function createVn(info) {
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

export async function deleteVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.delete(API_URL + '/id/' + String(info.vn_id));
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

export async function modifyVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.vn_id),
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

export async function copyVn(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(
      API_URL + '/copy/id/' + String(info.vn_id)+'/name/'+String(info.data.name),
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

export async function enableVn(info) {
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

export async function mapSnwgtoVn(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.vn_id) + '/add_snwg_list',
      info.data
    );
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
    console.log(error.response);
    console.log(error.response.data);
    ret.msg = error.response.data;
    return ret;
  }
}

export async function unmapSnwgtoVn(info) {
  let ret = {
    result:CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.vn_id) + '/del_snwg_list',
      info.data
    );
    if (response.data) {
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      console.log('failed to set data');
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

export async function routeVn(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(
      API_URL + '/type/' + String(info.type),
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
    if (
      error &&
      error.response &&
      error.response.status == 500 &&
      error.response.data.message &&
      error.response.data.message.id_list
    ) {
      ret.msg = error.response.data.message;
    }
    return ret;
  }
}

export async function downloadVnMultiVnTemplate() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/excel_template/multi_vn', {
      withCredential: true,
      header: { 'Content-Type': 'application/json' },
      responseType: 'blob',
    });
    if (response.data) {
      console.log(response.data);
      // 다운로드(서버에서 전달 받은 데이터) 받은 바이너리 데이터를 blob으로 변환합니다.
      const blob = new Blob([response.data]);
      // blob을 사용해 객체 URL을 생성합니다.
      const fileObjectUrl = window.URL.createObjectURL(blob);
      // blob 객체 URL을 설정할 링크를 만듭니다.
      const link = document.createElement('a');
      link.href = fileObjectUrl;
      link.style.display = 'none';
      // 다운로드 파일 이름을 추출하는 함수
      const extractDownloadFilename = (response) => {
        const disposition = response.headers['content-disposition'];
        if (disposition) {
          const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (match && match[1]) {
            return decodeURI(match[1].replace(/['"]/g, ''));
          }
        }
        // 기본 파일명 반환
        return 'Multi-VR-Setting-template.xlsx';
      };
      // 다운로드 파일 이름을 지정 할 수 있습니다.
      // 일반적으로 서버에서 전달해준 파일 이름은 응답 Header의 Content-Disposition에 설정됩니다.
      link.download = extractDownloadFilename(response);

      // 다운로드 파일의 이름은 직접 지정 할 수 있습니다.
      // link.download = "sample-file.xlsx";

      // 링크를 body에 추가하고 강제로 click 이벤트를 발생시켜 파일 다운로드를 실행시킵니다.
      document.body.appendChild(link);
      link.click();
      link.remove();

      // 다운로드가 끝난 리소스(객체 URL)를 해제합니다.
      window.URL.revokeObjectURL(fileObjectUrl);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response);
    ret.msg = '다운로드 실패';
    return ret;
  }
}

export async function downloadVnTemplateBulk() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/excel_template/vn_vngr', {
      withCredential: true,
      header: { 'Content-Type': 'application/json' },
      responseType: 'blob',
    });
    if (response.data) {
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const fileObjectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileObjectUrl;
      link.style.display = 'none';
      // 다운로드 파일 이름을 추출하는 함수
      const extractDownloadFilename = (response) => {
        const disposition = response.headers['content-disposition'];
        if (disposition) {
          const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (match && match[1]) {
            return decodeURI(match[1].replace(/['"]/g, ''));
          }
        }
        // 기본 파일명 반환
        return 'VirtualNetwork-Setting-template-v1.2.xlsx';
      };
      // 다운로드 파일 이름을 지정 할 수 있습니다.
      // 일반적으로 서버에서 전달해준 파일 이름은 응답 Header의 Content-Disposition에 설정됩니다.
      link.download = extractDownloadFilename(response);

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
    ret.msg = '다운로드 실패';
    return ret;
  }
}

export async function importVnMultiVn(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api_wo_to.post(
      API_URL + '/import/multi_vn',
      info.data,
      {
        withCredential: true,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    if (response.data) {
      // console.log(response);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    console.log(error.response);
    ret.msg = '설정 실패';
    if (error.response) {
      ret.data = error.response.data;
    }
    return ret;
  }
}

export async function deleteVnMultiVn() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.delete(API_URL + '/imported');
    if (response.data) {
      // console.log(response);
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