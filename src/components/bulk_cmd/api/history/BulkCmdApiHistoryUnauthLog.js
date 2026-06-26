import { api } from '../../../../api/Axios';
import * as CstDef from '../../../../commons/CstDef';

const API_URL = '/api/v1/history/security_log';

export async function showHistoryUnauthLog(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let addr = null;
  if (info.type === 'BRIEF') {
    addr = API_URL + '/brief_info';
  } else if (info.type === 'TOP_DEVICE') {
    let base = API_URL + '/top_device_info';
    const params = new URLSearchParams();
    params.append('start_date', String(info.search.dateFrom));
    params.append('end_date', String(info.search.dateTo));
    addr = `${base}?${params.toString()}`;
  } else if (info.type === 'CHART') {
    let base = API_URL + '/chart_info';
    const params = new URLSearchParams();
    params.append('start_date', String(info.search.dateFrom));
    params.append('end_date', String(info.search.dateTo));
    addr = `${base}?${params.toString()}`;
  } else if (info.type === 'LOG') {
    let base = API_URL;
    const params = new URLSearchParams();
    params.append('page_num', String(info.page));
    params.append('page_size', String(50)); // default page size 50.
    if (info.search !== null) {
      if (info.search.dateFrom !== '') {
        params.append('start_date', String(info.search.dateFrom));
      }
      if (info.search.dateTo !== '') {
        params.append('end_date', String(info.search.dateTo));
      }
      if (info.search.dvcName !== '') {
        params.append('dvc_nm', String(info.search.dvcName));
      }
      if (info.search.dvcType !== 0x0) {
        params.append('dvc_tp', String(info.search.dvcType));
      }
      if (info.search.protocol !== '전체') {
        params.append('protocol', String(info.search.protocol));
      }
      if (info.search.srcIp !== '') {
        params.append('src_ip', String(info.search.srcIp));
      }
      if (info.search.srcPort !== '') {
        params.append('src_port', String(info.search.srcPort));
      }
      if (info.search.dstIp !== '') {
        params.append('dest_ip', String(info.search.dstIp));
      }
      if (info.search.dstPort !== '') {
        params.append('dest_port', String(info.search.dstPort));
      }
    }
    addr = `${base}?${params.toString()}`;
  } else {
    ret.msg = 'Brief Invalid Type: ' + String(info.type);
    return ret;
  }

  try {
    const response = await api.get(addr);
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

export async function exportHistoryUnauthLog(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  let base = API_URL + '/export';
  const params = new URLSearchParams();
  params.append('start_date', String(info.search.dateFrom));
  params.append('end_date', String(info.search.dateTo));
  let addr = `${base}?${params.toString()}`;

  const response = await api.get(addr, {
    withCredential: true,
    header: { 'Content-Type': 'application/json' },
    responseType: 'blob',
  });
  try {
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
        const fileName = decodeURI(
          disposition
            .match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)[1]
            .replace(/['"]/g, '')
        );
        return fileName;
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
    ret.msg = error.response.data;
    return ret;
  }
}

export async function showHistoryUnauthLogFilter() {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  try {
    const response = await api.get(API_URL + '/filter_info');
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

export async function modifyHistoryUnauthLogFilter(info) {
  let ret = {
    result: CstDef.BULK_PROC_FAIL,
    msg: '',
    data: null,
  };

  try {
    const response = await api.put(API_URL + '/filter_info', info.data);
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
