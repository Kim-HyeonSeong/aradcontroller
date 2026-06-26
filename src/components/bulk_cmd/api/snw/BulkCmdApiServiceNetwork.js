import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/svc_ntwk';

export async function showSnwAll() {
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

export async function showSnwOne(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
    id: null,
  };
  // console.log(info);
  try {
    const response = await api.get(API_URL + '/id/' + String(info.snw_id));
    if (response.data) {
      // console.log(response.data);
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

export async function showSnwDef() {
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

export async function showSnwNew() {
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

export async function createSnw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    snw_id: '',
  };
  try {
    const response = await api.post(API_URL+'/', info.data);
    if (response.data) {
      // console.log(response.data);
      var recvData = response.data['message'];
      if (recvData != null) {
        ret.result = CstDef.BULK_PROC_SUCCESS;
        ret.msg = '서비스 네트워크 ID: ' + String(recvData);
        ret.snw_id = String(recvData);
      }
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

export async function deleteSnw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.delete(API_URL + '/id/' + String(info.snw_id));
    if (response.data) {
      // console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      return ret;
    } else {
      return ret;
    }
  } catch (error) {
    console.log(error);
    return ret;
  }
}

export async function modifySnw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/id/' + String(info.snw_id),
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

export async function copySnw(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(
      API_URL + '/copy/id/' + String(info.snw_id) + '/name/' + String(info.snw_name)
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

export async function enableSnw(info) {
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
      console.log('failed to set data');
      return ret;
    }
  } catch (error) {
    console.log(error);
    return ret;
  }
}

export async function downloadSnwTemplateBulk() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/excel_template/sn_sngr', {
      withCredential: true,
      header: { 'Content-Type': 'application/json' },
      responseType: 'blob',
    });
    if (response.data) {
      console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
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
        return 'ServiceNetwork-Setting-template-V1.0.xlsx';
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
