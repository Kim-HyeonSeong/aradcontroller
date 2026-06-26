import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/settings';

export async function showSystemSetting() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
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

export async function showSystemSettingIntf() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.get(API_URL + '/system/net_intf');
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

export async function rebootSystemSetting() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(API_URL + '/system/restart');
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

export async function modifySystemSetting(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(API_URL+'/', info.data);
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

export async function modifySystemSettingHoa(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(API_URL + '/hoa_range', info.data);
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

export async function modifySystemSettingBua(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(API_URL + '/bua_range', info.data);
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

export async function showSystemSettingSiteName() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.get(API_URL + '/site_name');
    if (response.data) {
      console.log(response.data);
      ret.result = CstDef.BULK_PROC_SUCCESS;
      ret.data = response.data['site_name'];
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

export async function getLocationInfo() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.get(API_URL + '/location_tag');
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

export async function modifySystemSettingLocationInfo(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };

  try {
    const response = await api.put(API_URL + '/location_tag', info.data);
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

export async function getProtocolInfo() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.get(API_URL + '/proto_map');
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

export async function getAvailableProtoInfo(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  
  try {
    const response = await api.get(API_URL + '/proto_map/available/'+ info.division);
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

export async function modifySystemSettingProtocolInfo(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  
  try {
    const response = await api.put(API_URL + '/proto_map', info.data);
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

export async function showAddressingRuleSet() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.get(API_URL+'/addr_rule_set');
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

export async function createAddressingRuleSet(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(API_URL+'/addr_rule_set', info.data);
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

export async function copyAddressingRuleSet(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.post(
      API_URL + '/addr_rule_set/copy/id/' + String(info.data.addr_id)+'/name/'+String(info.data.set_name),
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

export async function deleteAddressingRuleSet(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.delete(API_URL + '/addr_rule_set/id/' + String(info.addr_id));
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

export async function modifyAddressingRuleSet(info) {
  console.log(info);
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
  };
  try {
    const response = await api.put(
      API_URL + '/addr_rule_set/id/' + String(info.addr_id),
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

export async function exportAddressingRuleSet(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  const response = await api.get(API_URL + '/addr_rule_set/export/id/' + String(info.id), {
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

      // 파일 이름 설정
      const date = getCurrentDateFormatted();
      const setName = info.set_name || 'AddressRuleSetData';
      let fileName = `${setName}_${date}.xlsm`;
      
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

export async function downloadAddrRuleSetTemplate() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };
  try {
    const response = await api.get(API_URL + '/addr_rule_set/excel_template', {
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
        return 'Addressing-Rule-Set-template.xlsx';
      };
      // 다운로드 파일 이름을 지정 할 수 있습니다.
      // 일반적으로 서버에서 전달해준 파일 이름은 응답 Header의 Content-Disposition에 설정됩니다.
      link.download = extractDownloadFilename(response);

      // 다운로드 파일의 이름은 직접 지정 할 수 있습니다.
      // link.download = "Addressing-Rule-template.xlsx";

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