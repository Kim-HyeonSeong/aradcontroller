import * as CstDef from '../../../commons/CstDef';
import * as CvtSgwCmd from '../convert/sgw/ConvertSgwCmd';
import * as CvtPolgCmd from '../convert/pol/ConvertPolicyGroupCmd';
import * as CvtPolCmd from '../convert/pol/ConvertPolicyCmd';
import * as CvtVngCmd from '../convert/vn/ConvertVirtualNetworkGroupCmd';
import * as CvtVnCmd from '../convert/vn/ConvertVirtualNetworkCmd';
import * as CvtIvnfCmd from '../convert/ivnf/ConvertInterVnfCmd';
import * as CvtIvnfgCmd from '../convert/ivnf/ConvertInterVnfPeerGroupCmd';
import * as CvtSnwgCmd from '../convert/snw/ConvertServiceNetworkGroupCmd';
import * as CvtSnwCmd from '../convert/snw/ConvertServiceNetworkCmd';
import * as CvtDvcCmd from '../convert/device/ConvertDeviceCmd';
import * as CvtIotCmd from '../convert/iot/ConvertIotDeviceCmd';
import * as CvtAccWebCmd from '../convert/account/ConvertAccountWebCmd';
import * as CvtAccPgwCmd from '../convert/account/ConvertAccountPgwCmd';
import * as CvtIpsecTnlPolCmd from '../convert/ipsec/ConvertIpsecTunnelPolicyCmd';
import * as CvtIpsecVpngCmd from '../convert/ipsec/ConvertIpsecVpnGroupCmd';
import * as CvtIkeGwCmd from '../convert/ipsec/ConvertIkeGatewayCmd';
import * as CvtIkeCryptoCmd from '../convert/ipsec/ConvertIkeCryptoCmd';
import * as CvtIpsecCryptoCmd from '../convert/ipsec/ConvertIpsecCryptoCmd';
//import * as CvtImgPgwCmd from '../convert/img/ConvertImgPgwCmd';
//import * as CvtBackupContCmd from '../convert/backup/ConvertBackupCmd';

export function createRbCmd(row) {
    let ret = {
        cmd: Object,
        msg: String,
    };
    if (row.category === CstDef.BULK_CATEGORY_SGW) {
        ret = createRbCmdListSgw(row);
    } else if (row.category === CstDef.BULK_CATEGORY_PGWG) {
        ret = createRbCmdListDvcg(row);
    } else if (row.category === CstDef.BULK_CATEGORY_PGW) {
        ret = createRbCmdListDvc(row);
    } else if (row.category === CstDef.BULK_CATEGORY_POLG) {
        ret = createRbCmdListPolg(row);
    } else if (row.category === CstDef.BULK_CATEGORY_POL) {
        ret = createRbCmdListPol(row);
    } else if (row.category === CstDef.BULK_CATEGORY_VNG) {
        ret = createRbCmdListVng(row);
    } else if (row.category === CstDef.BULK_CATEGORY_VN) {
        ret = createRbCmdListVn(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IVNF) {
        ret = createRbCmdListIvnf(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IVNFG) {
        ret = createRbCmdListIvnfg(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SNWG) {
        ret = createRbCmdListSnwg(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SNW) {
        ret = createRbCmdListSnw(row);
    } else if (row.category === CstDef.BULK_CATEGORY_ACC_WEB) {
        ret = createRbCmdListAccWeb(row);
    } else if (row.category === CstDef.BULK_CATEGORY_ACC_PGW) {
        ret = createRbCmdListAccPgw(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IMG_PGW) {
        ret = createRbCmdListImgPgw(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY) {
        ret = createRbCmdListIpsecTunnelPolicy(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IPSEC_VPNG) {
        ret = createRbCmdListIpsecVpng(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IKE_GATEWAY) {
        ret = createRbCmdListIkeGw(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IKE_CRYPTO) {
        ret = createRbCmdListIkeCrypto(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IPSEC_CRYPTO) {
        ret = createRbCmdListIpsecCrypto(row);
    } else if (row.category === CstDef.BULK_CATEGORY_BACKUP_CONTROLLER) {
        ret = createRbCmdListBackupCont(row);
    } else if (row.category === CstDef.BULK_CATEGORY_IOT) {
        ret = createRbCmdListIot(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SGW_CONF_INTF) {
        ret = createRbCmdListSgwConfIntf(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE) {
        ret = createRbCmdListSgwConfBridge(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SGW_CONF_VLAN) {
        ret = createRbCmdListSgwConfVlan(row);
    } else if (row.category === CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE) {
        ret = createRbCmdListSgwConfStaticRoute(row);
    } else if (row.category === CstDef.BULK_CATEGORY_PGW_CONF_NETENV) {
        ret = createRbCmdListDvcConfNetEnv(row);
    } else if (row.category === CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT) {
        ret = createRbCmdListDvcConfLoginOpt(row);
    } else if (row.category === CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC) {
        ret = createRbCmdListDvcConfUserAdd(row);
    } else {
        ret.cmd = null;
        ret.msg = 'Invalid Category(' + String(row.category) + ')';
    }
    return ret;
}

export function createRbCmdListSgw(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtSgwCmd.getSgwEnableToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_LOGIN) {
        cmd = CvtSgwCmd.getSgwLoginToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
        cmd = CvtSgwCmd.getSgwUnmapVnToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
        cmd = CvtSgwCmd.getSgwMapVnToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListDvcg(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListDvc(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtDvcCmd.getDvcDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtDvcCmd.getDvcEnableToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_NETOPER) {
        cmd = CvtDvcCmd.getDvcNetOperToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_LOGIN) {
        cmd = CvtDvcCmd.getDvcLoginToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListPolg(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtPolgCmd.getPolgDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtPolgCmd.getPolgEnableToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
        cmd = CvtPolgCmd.getPolgUnmapPolToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
        cmd = CvtPolgCmd.getPolgMapPolToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
        cmd = CvtPolgCmd.getPolgUnmapDvcToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
        cmd = CvtPolgCmd.getPolgMapDvcToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListPol(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtPolCmd.getPolDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtPolCmd.getPolEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListVng(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtVngCmd.getVngDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtVngCmd.getVngEnableToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
        cmd = CvtVngCmd.getVngUnmapVnToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
        cmd = CvtVngCmd.getVngMapVnToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
        cmd = CvtVngCmd.getVngUnmapDvcToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
        cmd = CvtVngCmd.getVngMapDvcToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListVn(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtVnCmd.getVnDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtVnCmd.getVnEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIvnf(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIvnfCmd.getIvnfDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtIvnfCmd.getIvnfEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIvnfg(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIvnfgCmd.getIvnfgDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtIvnfgCmd.getIvnfgEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListSnwg(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtSnwgCmd.getSnwgDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtSnwgCmd.getSnwgEnableToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_MAP_ITEM) {
        cmd = CvtSnwgCmd.getSnwgUnmapSnwToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_ITEM) {
        cmd = CvtSnwgCmd.getSnwgMapSnwToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListSnw(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtSnwCmd.getSnwDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtSnwCmd.getSnwEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListAccWeb(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtAccWebCmd.getAccWebDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListAccPgw(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtAccPgwCmd.getAccPgwDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListImgPgw(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIpsecTunnelPolicy(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIpsecTnlPolCmd.getIpsecTunnelPolicyDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_ENABLE) {
        cmd = CvtIpsecTnlPolCmd.getIpsecTunnelPolicyEnableToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIpsecVpng(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIpsecVpngCmd.getIpsecVpngDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION_MAP_DVC) {
        cmd = CvtIpsecVpngCmd.getIpsecVpngUnmapMbrToBulkRbCmd(row.info);
        } else if (row.action === CstDef.NEW_BULK_ACTION_UNMAP_DVC) {
        cmd = CvtIpsecVpngCmd.getIpsecVpngMapMbrToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIkeGw(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIkeGwCmd.getIkeGwDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIkeCrypto(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIkeCryptoCmd.getIkeCryptoDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIpsecCrypto(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
        cmd = CvtIpsecCryptoCmd.getIpsecCryptoDeleteToBulkRbCmd(row.info);
        } else {
        msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListBackupCont(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListIot(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';

    if (row.method === CstDef.BULK_METHOD_POST) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
            cmd = CvtIotCmd.getIotDeleteToBulkRbCmd(row.info);
        } else {
            msg = method_str + 'Invalid ' + action_str;
        }
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        if (row.action === CstDef.NEW_BULK_ACTION) {
            cmd = CvtIotCmd.getIotEnableToBulkRbCmd(row.info);
        } else {
            msg = method_str + 'Invalid ' + action_str;
        }
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListSgwConfIntf(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
         msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}
  
export function createRbCmdListSgwConfBridge(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}
  
export function createRbCmdListSgwConfVlan(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}
  
export function createRbCmdListSgwConfStaticRoute(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}

export function createRbCmdListDvcConfNetEnv(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
         msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}
  
export function createRbCmdListDvcConfLoginOpt(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}
  
export function createRbCmdListDvcConfUserAdd(row) {
    let cmd = null;
    let msg = '';
    let method_str = 'Method(' + String(row.method) + ') ';
    let action_str = 'Action(' + String(row.action) + ') ';
  
    if (row.method === CstDef.BULK_METHOD_POST) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_DELETE) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_GET) {
        msg = method_str + 'Invalid ' + action_str;
    } else if (row.method === CstDef.BULK_METHOD_PUT) {
        msg = method_str + 'Invalid ' + action_str;
    } else {
        msg = 'Invalid ' + method_str;
    }
    return { cmd: cmd, msg: msg };
}