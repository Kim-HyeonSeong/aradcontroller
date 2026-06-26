import * as CstDef from '../../../../commons/CstDef';

export function getPolShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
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

export function getPolShowToBulkCmd(id) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ONE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      pol_id: id,
      data: null,
    },
  };

  return cmd;
}

export function getPolCreateToBulkCmd(pol) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: {
        svc_policy_id: null, // default null
        svc_policy_nm: pol.svc_policy_nm,
        intf_in: pol.intf_in,
        intf_out: pol.intf_out,
        chain: pol.chain,
        src_ip: pol.src_ip,
        src_prfx_len: pol.src_prfx_len,
        src_port: pol.src_port,
        src_port_end: pol.src_port_end,
        dest_ip: pol.dst_ip,
        dest_prfx_len: pol.dst_prfx_len,
        dest_port: pol.dst_port,
        dest_port_end: pol.dst_port_end,
        protocol_type: pol.protocol,
        target: pol.action,
      },
    },
  };

  cmd.content = getContentCreatePol(cmd.info);

  return cmd;
}

export function getPolDeleteToBulkCmd(pol) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      pol_id: pol.svc_policy_id,
      pol_name: pol.svc_policy_nm,
      data: null,
    },
  };

  cmd.content = getContentDeletePol(cmd.info);

  return cmd;
}

export function getPolDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      pol_id: info.data.svc_policy_id,
      pol_name: info.data.svc_policy_nm,
      data: null,
    },
  };

  cmd.content = getContentDeletePol(cmd.info);

  return cmd;
}

export function getPolModifyToBulkCmd(pol) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      pol_id: pol.svc_policy_id,
      pol_name: pol.svc_policy_nm,
      data: {
        svc_policy_id: pol.svc_policy_id,
        svc_policy_nm: pol.svc_policy_nm,
        chain: pol.chain,
        intf_in: pol.intf_in,
        intf_out: pol.intf_out,
        src_ip: pol.src_ip,
        src_prfx_len: pol.src_prfx_len,
        src_port: pol.src_port,
        src_port_end: pol.src_port_end,
        dest_ip: pol.dst_ip,
        dest_prfx_len: pol.dst_prfx_len,
        dest_port: pol.dst_port,
        dest_port_end: pol.dst_port_end,
        protocol_type: pol.protocol,
        target: pol.action,
      },
    },
  };

  cmd.content = getContentModifyPol(cmd.info);

  return cmd;
}

export function getPolCopyToBulkCmd(pol, data) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_POL,
        content: '',
        method: CstDef.BULK_METHOD_POST,
        action: CstDef.NEW_BULK_ACTION_COPY,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            pol_id: pol.pol_id,
            pol_name: pol.pol_name,
        },
    };

    cmd.content = getContentCopyPol(cmd.info);

    return cmd;
}

export function getPolEnableToBulkCmd(flag, pol) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      pol_id: pol.svc_policy_id,
      pol_name: pol.svc_policy_nm,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(pol.svc_policy_id));
  cmd.content = getContentPolEnable(cmd.info);

  return cmd;
}

export function getPolEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: info,
  };

  if (info.flag) {
    info.flag = false;
  } else {
    info.flag = true;
  }

  cmd.content = getContentPolEnable(cmd.info);

  return cmd;
}

export function getPolDownloadBulkTemplateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_POL,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_TEMPLATE_BULK,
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

// content
export function getContentCreatePol(info) {
  let content =
    'svc_policy_nm: ' +
    String(info.data.svc_policy_nm) +
    ', svc_policy_id: ' +
    String(null) +
    ', chain: ' +
    String(info.data.chain) +
    ', intf_in: ' +
    String(info.data.intf_in) +
    ', intf_out: ' +
    String(info.data.intf_out) +
    ', src_ip: ' +
    String(info.data.src_ip) +
    ', src_prfx_len: ' +
    String(info.data.src_prfx_len) +
    ', src_port: ' +
    String(info.data.src_port) +
    ', src_port_end: ' +
    String(info.data.src_port_end) +
    ', dest_ip: ' +
    String(info.data.dest_ip) +
    ', dest_prfx_len: ' +
    String(info.data.dest_prfx_len) +
    ', dest_port: ' +
    String(info.data.dest_port) +
    ', dest_port_end: ' +
    String(info.data.dest_port_end) +
    ', protocol_type: ' +
    String(info.data.protocol_type) +
    ', target: ' +
    String(info.data.target);
  return content;
}

export function getContentDeletePol(info) {
  let content = String(info.pol_name) + '(' + String(info.pol_id) + ')';
  return content;
}

export function getContentModifyPol(info) {
  let content =
    String(info.pol_name) +
    '(' +
    String(info.pol_id) +
    '). ' +
    'svc_policy_nm: ' +
    String(info.data.svc_policy_nm) +
    ', svc_policy_id: ' +
    String(info.data.svc_policy_id) +
    ', chain: ' +
    String(info.data.chain) +
    ', intf_in: ' +
    String(info.data.intf_in) +
    ', intf_out: ' +
    String(info.data.intf_out) +
    ', src_ip: ' +
    String(info.data.src_ip) +
    ', src_prfx_len: ' +
    String(info.data.src_prfx_len) +
    ', src_port: ' +
    String(info.data.src_port) +
    ', src_port_end: ' +
    String(info.data.src_port_end) +
    ', dest_ip: ' +
    String(info.data.dest_ip) +
    ', dest_prfx_len: ' +
    String(info.data.dest_prfx_len) +
    ', dest_port: ' +
    String(info.data.dest_port) +
    ', dest_port_end: ' +
    String(info.data.dest_port_end) +
    ', protocol_type: ' +
    String(info.data.protocol_type) +
    ', target: ' +
    String(info.data.target);
  return content;
}

export function getContentCopyPol(info) {
    let content =
        '복사. ' + String(info.pol_name) + '(' + String(info.pol_id) + '). ';
  
    return content;
}

export function getContentPolEnable(info) {
  let content = '';
  if (info.flag) {
    content = '활성 ';
  } else {
    content = '비활성 ';
  }
  content +=
    String(info.pol_name) + '(' + String(info.pol_id) + '). ' + 'id_list: [';
  for (let id of info.data.id_list) {
    content += String(id) + ' ';
  }
  content += ']';
  return content;
}
