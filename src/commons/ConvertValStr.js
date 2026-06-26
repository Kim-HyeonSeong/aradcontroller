import * as CstDef from './CstDef.js';
import * as SpnTypeList from './SpnTypeList.js';

export function getDvcTpToStr(val) {
  for (let item of SpnTypeList.AllDeviceList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return '---';
}

export function getDvcTpStrToVal(val) {
  for (let item of SpnTypeList.AllDeviceList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return 0x0;
}

export function getUintIpPortStr(uint32_ip, port) {
  let ip_str =
    String((uint32_ip >> 24) & 0xff) +
    '.' +
    String((uint32_ip >> 16) & 0xff) +
    '.' +
    String((uint32_ip >> 8) & 0xff) +
    '.' +
    String(uint32_ip & 0xff);

  if (port > 0) {
    return ip_str + ':' + String(port);
  } else {
    return ip_str;
  }
}

export function getIpPrefixToStr(ipStr, prfx) {
  var str = CstDef.PROTO_SEL_ALL_STR;
  if (ipStr !== '0.0.0.0') {
    str = String(ipStr) + '/' + String(prfx);
  }
  return str;
}

export function getIpStrPrefixToStr(ipStr, prfx) {
  var str = 'ANY';
  if (ipStr !== '0.0.0.0') {
    str = String(ipStr) + '/' + String(prfx);
  }
  return str;
}

export function getIpPrefixStrToStr(ip_prfx_str) {
  const arr = ip_prfx_str.split('/');
  let ipStr = '0.0.0.0';
  let prfx = 0;
  if (arr.length === 2) {
    ipStr = arr[0];
    prfx = arr[1];
  }
  return getIpPrefixToStr(ipStr, prfx);
}


export function getStrToIpStrPrefix(str) {
  let arr = [];
  if (str === 'ANY') {
    arr[0] = '0.0.0.0';
    arr[1] = 0;
  } else {
    arr = str.split('/');
  }
  return arr;
}

export function getPortRangeToStr(start, end) {
  var str = 'ANY';
  if (start !== 0) {
    if (start === end) {
      str = String(start);
    } else {
      str = String(start) + '~' + String(end);
    }
  }
  return str;
}

export function getPortRangeStrToStr(port_range_str) {
  const arr = port_range_str.split('~');
  let start = 0;
  let end = 0;
  if (arr.length === 2) {
    start = arr[0];
    end = arr[1];
  } else if (arr[0] != '0') {
    start = arr[0];
    end = arr[0];
  }
  return getPortRangeToStr(start, end);
}

export function getStrToPortRange(str) {
  let arr = [];
  if (str === 'ANY') {
    arr[0] = 0;
    arr[1] = 0;
  } else {
    arr = str.split('~');
    if (arr.length === 1) {
      arr[1] = arr[0];
    }
  }
  return arr;
}

export function getNetOpModeToStr(val) {
  for (let item of SpnTypeList.AllNetOpModeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSysStsToStr(enable, val) {
  if (enable !== CstDef.MODE_ENABLE) {
    return '---';
  }

  for (let item of SpnTypeList.AllSysStsList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getAliveToStr(enable, val) {
  if (enable !== CstDef.MODE_ENABLE) {
    return '---';
  }

  for (let item of SpnTypeList.AllAliveStsList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getMonitoringToStr(enable, val) {
  if (enable !== CstDef.MODE_ENABLE) {
    return '---';
  }

  for (let item of SpnTypeList.AllIoTMonList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getIdvcAliveToStr(enable, mon, val) {
  if (enable !== CstDef.MODE_ENABLE) {
    return '---';
  }
  if (mon !== CstDef.STS_IOT_MON) {
    return 'NoMON';
  }

  for (let item of SpnTypeList.AllIoTMonStsList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getVnTypeToStr(val) {
  for (let item of SpnTypeList.AllVnTypeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getVnTypeToFirstStr(val) {
  if (val === CstDef.VN_TYPE_GLOBAL) {
    return 'G';
  } else if (val === CstDef.VN_TYPE_INTER) {
    return 'I';
  } else {
    return '';
  }
}

export function getStrToVnType(val) {
  for (let item of SpnTypeList.AllVnTypeList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getNatUseToStr(val) {
  for (let item of SpnTypeList.AllNatUseList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToNatUse(val) {
  for (let item of SpnTypeList.AllNatUseList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getProtoToStr(val) {
  for (let item of SpnTypeList.AllProtoList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToProto(val) {
  for (let item of SpnTypeList.AllProtoList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getChainToStr(val) {
  for (let item of SpnTypeList.AllProtoChainList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToChain(val) {
  for (let item of SpnTypeList.AllProtoChainList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getActionToStr(val) {
  for (let item of SpnTypeList.AllProtoActionList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getChainIntfToStr(val) {
  for (let item of SpnTypeList.AllProtoIntfList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToChainIntf(val) {
  for (let item of SpnTypeList.AllProtoIntfList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getStrToAction(val) {
  for (let item of SpnTypeList.AllProtoActionList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getTnlStsToStr(val) {
  for (let item of SpnTypeList.AllTnlStsList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'UNKNOWN:' + String(val);
}

export function getIvnfPeerGroupToStr(val) {
  for (let item of SpnTypeList.AllIvnfPeerGroupList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'UNKNOWN:' + String(val);
}

export function getIvnfRangeToStr(val) {
  for (let item of SpnTypeList.AllIvnfRangeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'UNKNOWN:' + String(val);
}

export function getAdminTypeToStr(val) {
  for (let item of SpnTypeList.AllAdminTypeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return '기타(' + String(val) + ')';
}

export function getAdminPermToStr(val) {
  for (let item of SpnTypeList.AllAdminPermList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return '기타(' + String(val) + ')';
}

export function getHisAdminEvtToStr(val) {
  for (let item of SpnTypeList.AllHistoryAdminEvtList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSnwTypeToStr(val) {
  for (let item of SpnTypeList.AllSnwTypeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToSnwType(val) {
  for (let item of SpnTypeList.AllSnwTypeList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getSnwIdeviceFwdToStr(val) {
  for (let item of SpnTypeList.AllSnwIdeviceFwdList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getStrToSnwIdeviceFwd(val) {
  for (let item of SpnTypeList.AllSnwIdeviceFwdList) {
    if (item.label === val) {
      return Number(item.value);
    }
  }
  return -1;
}

export function getSgwCfgIntfTypeModeToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfTypeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSgwCfgIntfSwitchModeToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfSwitchModeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSgwCfgIntfEnableToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfEnableList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSgwCfgIntfDuplexToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfDuplexList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSgwCfgIntfIPTypeToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfIPTypeList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return '---';
}

export function getSgwCfgIntfStatusToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgIntfStatusList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSgwCfgBrgProtoToStr(val) {
  for (let item of SpnTypeList.AllSgwCfgBridgeProtocolList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getBulkCategoryToStr(val) {
  for (let item of SpnTypeList.AllBulkCategoryList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getBulkMethodToStr(val) {
  for (let item of SpnTypeList.AllBulkMethodList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getBulkProcToStr(val) {
  for (let item of SpnTypeList.AllBulkProcList) {
    if (item.value === val) {
      return String(item.label);
    }
  }
  return 'other';
}

export function getSnwRegStsToStr(val) {
  for (let item of SpnTypeList.AllRegisteredList) {
    if (item.value == val) {
      return String(item.label);
    }
  }
  return 'other';
}



