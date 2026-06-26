import Swal from "sweetalert2"
import dayjs from 'dayjs';

export function checkDate(dateFrom, dateTo) {
  if(dateFrom !== '' && dateTo !== '') {
    const from = Date.parse(dateFrom)
    const to = Date.parse(dateTo)
    if(from>to){
      Swal.fire({
        icon: 'error',
        title: '날짜 입력 오류',
        text: '시작일이 종료일보다 늦습니다.',
        })
      return false
    }
  }
  return true
}

export function stringToKey(str) {
  if( str === '관리자') {
    return 1
  } else if( str === 'ID') {
    return 2
  } else {
    return 0
  }
}

export function eventToString(event) {
  if( event === 1) {
    return '추가'
  } else if( event === 2) {
    return '수정'
  } else if( event === 3) {
    return '삭제'
  } else {
    return 'null'
  }
}

export function stringToEvent(str) {
  if( str === '추가') {
    return 1
  } else if( str === '수정') {
    return 2
  } else if( str === '삭제') {
    return 3
  } else {
    return 0
  }
}

export function uint32ToIp(num) {
    return (
      (num >>> 24) + '.' +
      ((num >>> 16) & 0xFF) + '.' +
      ((num >>> 8) & 0xFF) + '.' +
      (num & 0xFF)
    );
  }

export function stringIdToLoginName(adminList, id) {
  for(let admin of adminList) {
    if (Number(id) === admin.admin_id) {
      return String(admin.admin_name)
    }
  }
  return 'null'
}

export function stringIdToLoginId(adminList, id) {
  for(let admin of adminList) {
    if (Number(id) === admin.admin_id) {
      return String(admin.admin_login_id)
    }
  }
  return 'null'
}

export function makeAddrFromParams(base, info, page) {
    const params = new URLSearchParams();

    // 페이지 번호는 그대로 사용
    params.append('page_num', String(page));

    // rowsPerPage가 undefined인 경우 기본값 20을 사용
    const rowsPerPage = info.rowsPerPage !== undefined ? info.rowsPerPage : 20;
    params.append('page_size', String(rowsPerPage));

    // start_date와 end_date가 undefined 또는 빈 문자열이면 오늘 날짜를 기본값으로 사용 (원하는 기본값으로 수정 가능)
    const defaultDate = dayjs().format('YYYY-MM-DD');
    const startDate =
      info.dateFrom !== undefined && info.dateFrom !== '' ? info.dateFrom : defaultDate;
    const endDate =
      info.dateTo !== undefined && info.dateTo !== '' ? info.dateTo : defaultDate;
    params.append('start_date', String(startDate));
    params.append('end_date', String(endDate));

    // evtType 처리 (예외 값이 아닌 경우에만 event_type 파라미터 추가)
    if (info.evtType !== '전체') {
      let event = stringToEvent(info.evtType);
      if (event !== 0) {
        params.append('event_type', String(event));
      }
    }

    const addr = `${base}?${params.toString()}`;
    return addr;
}


export function initDate() {
  let dateFrom
  let dateTo

  // TO
  let now = new Date()
  dateTo = String(now.getFullYear())
  dateTo = dateTo.concat(String('-'))
  if (now.getMonth() + 1 < 10) {
    dateTo = dateTo.concat(String('0'))
  }
  dateTo = dateTo.concat(String(now.getMonth() + 1), '-')
  if (now.getDate() < 10) {
    dateTo = dateTo.concat(String('0'))
  }
  dateTo = dateTo.concat(String(now.getDate()))

  // FROM
  let lastweek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7)
  dateFrom = String(lastweek.getFullYear())
  dateFrom = dateFrom.concat(String('-'))
  if (lastweek.getMonth() + 1 < 10) {
    dateFrom = dateFrom.concat(String('0'))
  }
  dateFrom = dateFrom.concat(String(lastweek.getMonth() + 1), '-')
  if (lastweek.getDate() < 10) {
    dateFrom = dateFrom.concat(String('0'))
  }
  dateFrom = dateFrom.concat(String(lastweek.getDate()))
  return { dateFrom, dateTo }
}

export function resetSearchInfo() {
  let keyType = '전체'
  let keyStr = ''
  let evtType = '전체'
  let dateFrom = ''
  let dateTo = ''
  let rowsPerPage = '20'

  let date = initDate()
  dateFrom = date.dateFrom
  dateTo = date.dateTo

  return { keyType, keyStr, evtType, dateFrom, dateTo, rowsPerPage }
}

export function setPagination(page_num, page_size, total_rows, total_page) {
  // let sortBy = page_sortBy
  // let descending = page_desc
  let page = page_num
  let rowsPerPage = page_size
  let rowsNumber = total_rows
  let max = total_page

  // TODO

  return { page, rowsPerPage, rowsNumber, max }
}
