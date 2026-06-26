import * as CstDef from '../../../../commons/CstDef';

export function getIpsecVpngShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  return cmd;
}

export function getIpsecVpngShowMapDvcToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getIpsecVpngCreateToBulkCmd(vpng) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng.id,
      vpng_name: vpng.name,
      data: vpng,
    },
  };

  cmd.content = getContentCreateIpsecVpng(cmd.info);

  return cmd;
}

export function getIpsecVpngDeleteToBulkCmd(vpng) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng.id,
      vpng_name: vpng.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIpsecVpng(cmd.info);

  return cmd;
}

export function getIpsecVpngDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: info.profile_id,
      vpng_name: info.profile_name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIpsecVpng(cmd.info);

  return cmd;
}

export function getIpsecVpngModifyToBulkCmd(vpng) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng.id,
      vpng_name: vpng.name,
      data: vpng,
    },
  };

  cmd.content = getContentModifyIpsecVpng(cmd.info);

  return cmd;
}

export function getIpsecVpngCopyToBulkCmd(vpng) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng.id,
      vpng_name: vpng.name,
      data: null,
    },
  };

  cmd.content = getContentCopyIpsecVpng(cmd.info);

  return cmd;
}

export function getIpsecVpngMapMbrToBulkCmd(vpng_name, vpng_id, mbr) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng_id,
      vpng_name: vpng_name,
      data: mbr,
    },
  };

  cmd.content = getContentIpsecVpngMbr(cmd.info);

  return cmd;
}

export function getIpsecVpngMapMbrToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_MAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: info.vpng_id,
      vpng_name: info.vpng_name,
      data: {
        add_device_list: info.data.del_device_list,
        add_group_list: info.data.del_group_list,
        del_device_list: info.data.add_device_list,
        del_group_list: info.data.add_group_list,
      },
    },
  };

  cmd.content = getContentIpsecVpngMbr(cmd.info);

  return cmd;
}

export function getIpsecVpngUnmapMbrToBulkCmd(vpng_name, vpng_id, mbr) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: vpng_id,
      vpng_name: vpng_name,
      data: mbr,
    },
  };

  cmd.content = getContentIpsecVpngMbr(cmd.info);

  return cmd;
}

export function getIpsecVpngUnmapMbrToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_VPNG,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_UNMAP_DVC,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      vpng_id: info.vpng_id,
      vpng_name: info.vpng_name,
      data: {
        add_device_list: info.data.del_device_list,
        add_group_list: info.data.del_group_list,
        del_device_list: info.data.add_device_list,
        del_group_list: info.data.add_group_list,
      },
    },
  };

  cmd.content = getContentIpsecVpngMbr(cmd.info);

  return cmd;
}

// content
export function getContentCreateIpsecVpng(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', status: ' +
    String(info.data.status) +
    ', type: ' +
    String(info.data.type) +
    ', excepted_server: ' +
    String(info.data.excepted_server) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentDeleteIpsecVpng(info) {
  let content = String(info.vpng_name) + '(' + String(info.vpng_id) + ')';
  return content;
}

export function getContentModifyIpsecVpng(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', status: ' +
    String(info.data.status) +
    ', type: ' +
    String(info.data.type) +
    ', excepted_server: ' +
    String(info.data.excepted_server) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentCopyIpsecVpng(info) {
  let content =
    '복사 ' + String(info.vpng_name) + '(' + String(info.vpng_id) + '). ';
  return content;
}

export function getContentIpsecVpngMbr(info) {
  let content =
    'name: ' + String(info.vpng_name) + '(id: ' + String(info.vpng_id) + '). ';
  content += 'add_device_list: [';
  for (let item of info.data.add_device_list) {
    content += '{id: ' + String(item.id) + '},';
  }
  content += '], ';
  content += 'add_group_list: [';
  for (let item of info.data.add_group_list) {
    content += '{id: ' + String(item.id) + '},';
  }
  content += '], ';
  content += 'del_device_list: [';
  for (let item of info.data.del_device_list) {
    content += '{id: ' + String(item.id) + '},';
  }
  content += '], ';
  content += 'del_group_list: [';
  for (let item of info.data.del_group_list) {
    content += '{id: ' + String(item.id) + '},';
  }
  content += '] ';
  return content;
}
