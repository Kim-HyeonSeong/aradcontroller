import * as CstDef from '../../../commons/CstDef';
import * as ApiSgw from '../api/sgw/applyCmdListSgw';
import * as ApiDvc from '../api/device/applyCmdListDevice';
import * as ApiPol from '../api/pol/applyCmdListPol';
import * as ApiVn from '../api/vn/applyCmdListVn';
import * as ApiIvnf from '../api/ivnf/applyCmdListIvnf';
import * as ApiSnw from '../api/snw/applyCmdListSnw';
import * as ApiAcc from '../api/account/applyCmdListAccount';
import * as ApiImg from '../api/img/applyCmdListImg';
import * as ApiIpsec from '../api/ipsec/applyCmdListIpsec';
import * as ApiBackup from '../api/backup/applyCmdListBackup';
import * as ApiIot from '../api/iot/applyCmdListIotDevice';
import * as ApiDashboard from '../api/dashboard/applyCmdListDashboard';
import * as ApiSgwConf from '../api/sgw_conf/applyCmdListSgwConf';
import * as ApiSysSet from '../api/sysset/applyCmdListSystemSetting';
import * as ApiDvcConf from '../api/dvc_conf/applyCmdListDvcConf';
import * as ApiHistory from '../api/history/applyCmdListHistory';
import * as ApiReport from '../api/report/applyCmdListReport';
import * as ApiNetworks from '../api/networks/applyCmdListNetworks';

export async function applyCmd(cmd) {
    let ret = {};
    if (cmd.category === CstDef.BULK_CATEGORY_SGW) {
      ret = await applyCmdListSgw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_PGWG) {
      ret = await applyCmdListDvcg(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_PGW) {
      ret = await applyCmdListDvc(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_POLG) {
      ret = await applyCmdListPolg(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_POL) {
      ret = await applyCmdListPol(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_VNG) {
      ret = await applyCmdListVng(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_VN) {
      ret = await applyCmdListVn(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IVNF) {
      ret = await applyCmdListIvnf(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IVNFG) {
      ret = await applyCmdListIvnfg(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SNWG) {
      ret = await applyCmdListSnwg(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SNW) {
      ret = await applyCmdListSnw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_ACC_WEB) {
      ret = await applyCmdListAccWeb(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_ACC_PGW) {
      ret = await applyCmdListAccPgw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IMG_PGW) {
      ret = await applyCmdListImgPgw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IPSEC_MODE) {
      ret = await applyCmdListIpsecMode(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY) {
      ret = await applyCmdListIpsecTunnelPolicy(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IPSEC_VPNG) {
      ret = await applyCmdListIpsecVpng(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IKE_GATEWAY) {
      ret = await applyCmdListIkeGw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IKE_CRYPTO) {
      ret = await applyCmdListIkeCrypto(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IPSEC_CRYPTO) {
      ret = await applyCmdListIpsecCrypto(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_AES_POLICY) {
      ret = await applyCmdListAsePolicy(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_AES_PROFILE) {
      ret = await applyCmdListAseProfile(cmd);
    }else if (cmd.category === CstDef.BULK_CATEGORY_BACKUP_CONTROLLER) {
      ret = await applyCmdListBackupCont(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_IOT) {
      ret = await applyCmdListIot(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_DASHBOARD) {
      ret = await applyCmdListDashboard(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SGW_CONF_INTF) {
      ret = await applyCmdListSgwConfIntf(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE) {
      ret = await applyCmdListSgwConfBrg(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SGW_CONF_VLAN) {
      ret = await applyCmdListSgwConfVlan(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE) {
      ret = await applyCmdListSgwConfStaticRoute(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_SYSTEM_SETTING) {
      ret = await applyCmdListSysSet(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_PGW_CONF_NETENV) {
      ret = await applyCmdListDvcConfNetEnv(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT) {
      ret = await applyCmdListDvcConfLoginOpt(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC) {
      ret = await applyCmdListDvcConfAddiFunc(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_HISTORY_ADMIN) {
      ret = await applyCmdListHistoryAdmin(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG) {
      ret = await applyCmdListHistoryUnauthLog(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_REPORT_PGW) {
      ret = await applyCmdListReportDvc(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_REPORT_IOT) {
      ret = await applyCmdListReportIot(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_REPORT_UNAUTH_LOG) {
      ret = await applyCmdListReportUnauthLog(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_REPORT_SGW) {
      ret = await applyCmdListReportSgw(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_NETWORKS_ETHERNET) {
      ret = await applyCmdListNtwsEth(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE) {
      ret = await applyCmdListNtwsEthProfile(cmd);
    } else if (cmd.category === CstDef.BULK_CATEGORY_NETWORKS_DHCP) {
      ret = await applyCmdListNtwsDhcp(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Category(' + String(cmd.category) + ')';
      ret.data = null;
    }
  
    return ret;
  }
  
  export async function applyCmdListSgw(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiSgw.applyCmdListSgwPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiSgw.applyCmdListSgwDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiSgw.applyCmdListSgwGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiSgw.applyCmdListSgwPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }

  export async function applyCmdListDvcg(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiDvc.applyCmdListDvcgPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiDvc.applyCmdListDvcgDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiDvc.applyCmdListDvcgGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiDvc.applyCmdListDvcgPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListDvc(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiDvc.applyCmdListDvcPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiDvc.applyCmdListDvcDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiDvc.applyCmdListDvcGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiDvc.applyCmdListDvcPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListPolg(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiPol.applyCmdListPolgPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiPol.applyCmdListPolgDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiPol.applyCmdListPolgGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiPol.applyCmdListPolgPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListPol(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiPol.applyCmdListPolPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiPol.applyCmdListPolDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiPol.applyCmdListPolGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiPol.applyCmdListPolPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListVng(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiVn.applyCmdListVngPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiVn.applyCmdListVngDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiVn.applyCmdListVngGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiVn.applyCmdListVngPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListVn(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiVn.applyCmdListVnPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiVn.applyCmdListVnDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiVn.applyCmdListVnGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiVn.applyCmdListVnPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIvnf(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIvnf.applyCmdListIvnfPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIvnf.applyCmdListIvnfDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIvnf.applyCmdListIvnfGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIvnf.applyCmdListIvnfPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIvnfg(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIvnf.applyCmdListIvnfgPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIvnf.applyCmdListIvnfgDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIvnf.applyCmdListIvnfgGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIvnf.applyCmdListIvnfgPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListSnwg(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiSnw.applyCmdListSnwgPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiSnw.applyCmdListSnwgDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiSnw.applyCmdListSnwgGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiSnw.applyCmdListSnwgPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListSnw(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiSnw.applyCmdListSnwPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiSnw.applyCmdListSnwDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiSnw.applyCmdListSnwGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiSnw.applyCmdListSnwPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListAccWeb(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiAcc.applyCmdListAccWebPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiAcc.applyCmdListAccWebDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiAcc.applyCmdListAccWebGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiAcc.applyCmdListAccWebPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListAccPgw(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiAcc.applyCmdListAccPgwPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiAcc.applyCmdListAccPgwDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiAcc.applyCmdListAccPgwGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiAcc.applyCmdListAccPgwPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListImgPgw(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiImg.applyCmdListImgPgwPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiImg.applyCmdListImgPgwDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiImg.applyCmdListImgPgwGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiImg.applyCmdListImgPgwPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIpsecMode(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIpsecModePost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIpsecModeDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIpsecModeGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIpsecModePut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIpsecTunnelPolicy(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIpsecTnlPolPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIpsecTnlPolDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIpsecTnlPolGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIpsecTnlPolPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIpsecVpng(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIpsecVpngPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIpsecVpngDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIpsecVpngGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIpsecVpngPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIkeGw(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIkeGwPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIkeGwDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIkeGwGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIkeGwPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIkeCrypto(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIkeCryptoPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIkeCryptoDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIkeCryptoGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIkeCryptoPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIpsecCrypto(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIpsec.applyCmdListIpsecCryptoPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIpsec.applyCmdListIpsecCryptoDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIpsec.applyCmdListIpsecCryptoGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIpsec.applyCmdListIpsecCryptoPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }

  export async function applyCmdListAsePolicy(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiIpsec.applyCmdListAesPolicyPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiIpsec.applyCmdListAesPolicyDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiIpsec.applyCmdListAesPolicyGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiIpsec.applyCmdListAesPolicyPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListAseProfile(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = await ApiIpsec.applyCmdListAesProfilePost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = await ApiIpsec.applyCmdListAesProfileDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiIpsec.applyCmdListAesProfileGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiIpsec.applyCmdListAesProfilePut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}
  
  export async function applyCmdListBackupCont(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiBackup.applyCmdListBackupPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiBackup.applyCmdListBackupDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiBackup.applyCmdListBackupGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiBackup.applyCmdListBackupPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListIot(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiIot.applyCmdListIotDevicePost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiIot.applyCmdListIotDeviceDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiIot.applyCmdListIotDeviceGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiIot.applyCmdListIotDevicePut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
  }
  
  export async function applyCmdListDashboard(cmd) {
    let ret = {};
    if (cmd.method === CstDef.BULK_METHOD_POST) {
      ret = await ApiDashboard.applyCmdListDashboardPost(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
      ret = await ApiDashboard.applyCmdListDashboardDelete(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_GET) {
      ret = await ApiDashboard.applyCmdListDashboardGet(cmd);
    } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
      ret = await ApiDashboard.applyCmdListDashboardPut(cmd);
    } else {
      ret.result = CstDef.BULK_PROC_FAIL;
      ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
    }
    return ret;
}

export async function applyCmdListSgwConfIntf(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiSgwConf.applyCmdListSgwConfIntfPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiSgwConf.applyCmdListSgwConfIntfDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiSgwConf.applyCmdListSgwConfIntfGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiSgwConf.applyCmdListSgwConfIntfPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListSgwConfBrg(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiSgwConf.applyCmdListSgwConfBrgPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiSgwConf.applyCmdListSgwConfBrgDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiSgwConf.applyCmdListSgwConfBrgGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiSgwConf.applyCmdListSgwConfBrgPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListSgwConfVlan(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiSgwConf.applyCmdListSgwConfVlanPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiSgwConf.applyCmdListSgwConfVlanDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiSgwConf.applyCmdListSgwConfVlanGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiSgwConf.applyCmdListSgwConfVlanPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListSgwConfStaticRoute(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiSgwConf.applyCmdListSgwConfStaticRoutePost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiSgwConf.applyCmdListSgwConfStaticRouteDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiSgwConf.applyCmdListSgwConfStaticRouteGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiSgwConf.applyCmdListSgwConfStaticRoutePut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListSysSet(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiSysSet.applyCmdListSysSetPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiSysSet.applyCmdListSysSetDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiSysSet.applyCmdListSysSetGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiSysSet.applyCmdListSysSetPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}


export async function applyCmdListDvcConfNetEnv(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiDvcConf.applyCmdListDvcConfNetEnvPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiDvcConf.applyCmdListDvcConfNetEnvDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiDvcConf.applyCmdListDvcConfNetEnvGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiDvcConf.applyCmdListDvcConfNetEnvPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListDvcConfLoginOpt(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiDvcConf.applyCmdListDvcConfLoginOptPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiDvcConf.applyCmdListDvcConfLoginOptDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiDvcConf.applyCmdListDvcConfLoginOptGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiDvcConf.applyCmdListDvcConfLoginOptPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListDvcConfAddiFunc(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiDvcConf.applyCmdListDvcConfAddiFuncPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiDvcConf.applyCmdListDvcConfAddiFuncDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiDvcConf.applyCmdListDvcConfAddiFuncGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiDvcConf.applyCmdListDvcConfAddiFuncPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListHistoryAdmin(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiHistory.applyCmdListHistoryAdminPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiHistory.applyCmdListHistoryAdminDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiHistory.applyCmdListHistoryAdminGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiHistory.applyCmdListHistoryAdminPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListHistoryUnauthLog(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiHistory.applyCmdListHistoryUnauthLogPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiHistory.applyCmdListHistoryUnauthLogDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiHistory.applyCmdListHistoryUnauthLogGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiHistory.applyCmdListHistoryUnauthLogPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListReportDvc(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiReport.applyCmdListReportDvcStsPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiReport.applyCmdListReportDvcStsDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiReport.applyCmdListReportDvcStsGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = ApiReport.applyCmdListReportDvcStsPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListReportIot(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiReport.applyCmdListReportIotStsPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiReport.applyCmdListReportIotStsDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiReport.applyCmdListReportIotStsGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = ApiReport.applyCmdListReportIotStsPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListReportUnauthLog(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiReport.applyCmdListReportUnauthLogPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiReport.applyCmdListReportUnauthLogDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiReport.applyCmdListReportUnauthLogGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = ApiReport.applyCmdListReportUnauthLogPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListReportSgw(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiReport.applyCmdListReportSgwStsPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiReport.applyCmdListReportSgwStsDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiReport.applyCmdListReportSgwStsGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = ApiReport.applyCmdListReportSgwStsPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListNtwsEth(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiNetworks.applyCmdListNtwsEthPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiNetworks.applyCmdListNtwsEthDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiNetworks.applyCmdListNtwsEthGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiNetworks.applyCmdListNtwsEthPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListNtwsEthProfile(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiNetworks.applyCmdListNtwsEthProfilePost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiNetworks.applyCmdListNtwsEthProfileDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiNetworks.applyCmdListNtwsEthProfileGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = await ApiNetworks.applyCmdListNtwsEthProfilePut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

export async function applyCmdListNtwsDhcp(cmd) {
  let ret = {};
  if (cmd.method === CstDef.BULK_METHOD_POST) {
    ret = ApiNetworks.applyCmdListNtwsDhcpPost(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_DELETE) {
    ret = ApiNetworks.applyCmdListNtwsDhcpDelete(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_GET) {
    ret = await ApiNetworks.applyCmdListNtwsDhcpGet(cmd);
  } else if (cmd.method === CstDef.BULK_METHOD_PUT) {
    ret = ApiNetworks.applyCmdListNtwsDhcpPut(cmd);
  } else {
    ret.result = CstDef.BULK_PROC_FAIL;
    ret.msg = 'Invalid Method(' + String(cmd.method) + ')';
  }
  return ret;
}

