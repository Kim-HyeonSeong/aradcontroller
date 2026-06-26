import * as CstDef from '../../../../commons/CstDef';

export function getIpsecTunnelPolicyShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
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

export function getIpsecTunnelPolicyCreateToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: profile,
    },
  };

  cmd.content = getContentCreateIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyDeleteToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyDeleteToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: info.data.id,
      profile_name: info.data.name,
      data: null,
    },
  };

  cmd.content = getContentDeleteIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyModifyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: profile,
    },
  };

  cmd.content = getContentModifyIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyCopyToBulkCmd(profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      profile_id: profile.id,
      profile_name: profile.name,
      data: null,
    },
  };

  cmd.content = getContentCopyIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyEnableToBulkCmd(flag, profile) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ENABLE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_ADD,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      flag: flag,
      profile_id: profile.id,
      profile_name: profile.name,
      data: {
        id_list: [],
      },
    },
  };

  cmd.info.data.id_list.push(String(profile.id));
  cmd.content = getContentEnableIpsecTunnelPolicy(cmd.info);

  return cmd;
}

export function getIpsecTunnelPolicyEnableToBulkRbCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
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

  cmd.content = getContentEnableIpsecTunnelPolicy(cmd.info);

  return cmd;
}

// content
export function getContentCreateIpsecTunnelPolicy(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', ipsec_protocol: ' +
    String(info.data.ipsec_protocol) +
    ', vpn_gateway_group_id: ' +
    String(info.data.vpn_gateway_group_id) +
    ', local_address_type: ' +
    String(info.data.local_address_type) +
    ', vpn_client_group_id: ' +
    String(info.data.vpn_client_group_id) +
    ', remote_address_type: ' +
    String(info.data.remote_address_type) +
    ', ike_gateway_profile_id: ' +
    String(info.data.ike_gateway_profile_id) +
    ', ipsec_crypto_profile_id: ' +
    String(info.data.ipsec_crypto_profile_id) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentDeleteIpsecTunnelPolicy(info) {
  let content = String(info.profile_name) + '(' + String(info.profile_id) + ')';
  return content;
}

export function getContentModifyIpsecTunnelPolicy(info) {
  let content =
    'id: ' +
    String(info.data.id) +
    ', name: ' +
    String(info.data.name) +
    ', ipsec_protocol: ' +
    String(info.data.ipsec_protocol) +
    ', vpn_gateway_group_id: ' +
    String(info.data.vpn_gateway_group_id) +
    ', local_address_type: ' +
    String(info.data.local_address_type) +
    ', vpn_client_group_id: ' +
    String(info.data.vpn_client_group_id) +
    ', remote_address_type: ' +
    String(info.data.remote_address_type) +
    ', ike_gateway_profile_id: ' +
    String(info.data.ike_gateway_profile_id) +
    ', ipsec_crypto_profile_id: ' +
    String(info.data.ipsec_crypto_profile_id) +
    ', description: ' +
    String(info.data.description);
  return content;
}

export function getContentCopyIpsecTunnelPolicy(info) {
  let content =
    '복사 ' + String(info.profile_name) + '(' + String(info.profile_id) + '). ';
  return content;
}

export function getContentEnableIpsecTunnelPolicy(info) {
  let content = '';
  if (info.flag) {
    content = '활성. ';
  } else {
    content = '비활성. ';
  }
  content +=
    String(info.profile_name) +
    '(' +
    String(info.profile_id) +
    '). ' +
    'id_list: ';
  for (let id of info.data.id_list) {
    content += String(id) + ' ';
  }
  return content;
}
