import * as CstDef from '../../../../commons/CstDef';

export function getSysSetShowToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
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

export function getSysSetShowIntfToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_INTF,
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

export function getSysSetModifyToBulkCmd(sys) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: sys,
    },
  };

  cmd.content = getContentSysSetModify(cmd.info);

  return cmd;
}

export function getSysSetHoaModifyToBulkCmd(hoa) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_HOA,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: hoa,
    },
  };

  cmd.content = getContentSysSetHoaModify(cmd.info);

  return cmd;
}

export function getSysSetBuaModifyToBulkCmd(bua) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_BUA,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: bua,
    },
  };

  cmd.content = getContentSysSetBuaModify(cmd.info);

  return cmd;
}

export function getSysSetRestartToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_REBOOT,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  cmd.content = 'Controller 재시작.'

  return cmd;
}

export function getSysSetShowSiteNameToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_SITE_NAME,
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

export function getSysSetLocationTagToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_LOCATION_TAG,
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

export function getSysSetLocationTagModifyToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_LOCATION_TAG,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: info,
    },
  };

  cmd.content = getContentSysSetLocationTagModify(cmd.info);
  return cmd;
}

export function getSysSetProtocolTagToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_SYS_PROTOCOL,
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

export function getSysSetAvailableProtoToBulkCmd(division) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_SYS_AVAILABLE_PROTO,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      division: division,
      data: null,
    },
  };

  return cmd;
}

export function getSysSetProtocolModifyToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_SYS_PROTOCOL,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: info,
    },
  };

  cmd.content = getContentSysSetProtocolModify(cmd.info);
  return cmd;
}

export function getSysSetAddressingRuleShowToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_ADDRESSING_RULE,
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

export function getSysSetAddressingRuleCreateToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_ADDRESSING_RULE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: info,
    },
  };

  cmd.content = getContentSysSetAddressingRuleCreate(cmd.info);

  return cmd;
}

export function getSysSetAddressingRuleCopyToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_COPY,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: info,
    },
  };

  cmd.content = getContentSysSetAddressingRuleCopy(cmd.info);

  return cmd;
}

export function getSysSetAddressingRuleModifyToBulkCmd(info) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_ADDRESSING_RULE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      addr_id: info.id,
      data: info,
    },
  };

  cmd.content = getContentSysSetAddressingRuleModify(cmd.info);

  return cmd;
}

export function getSysSetAddressingRuleDeleteToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
        content: '',
        method: CstDef.BULK_METHOD_DELETE,
        action: CstDef.NEW_BULK_ACTION_ADDRESSING_RULE,
        fail: CstDef.BULK_FAIL_CONTINUE,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            set_name: info.set_name,
            addr_id: info.addr_id,
            data: null,
        },
    };

    cmd.content = getContentSysSetDeleteAddressingRule(cmd.info);

    return cmd;
}

export function getSysSetAddressingRuleTemplateToBulkCmd() {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_TEMPLATE,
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

export function getSysSetAddressingRuleExportToBulkCmd(info) {
    let cmd = {
        seq_id: 0,
        category: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
        content: '',
        method: CstDef.BULK_METHOD_GET,
        action: CstDef.NEW_BULK_ACTION_EXPORT,
        fail: CstDef.BULK_FAIL_STOP,
        rollback: CstDef.BULK_ROLLBACK_SKIP,
        result: CstDef.BULK_PROC_DEFAULT,
        msg: '',
        info: {
            id : info.id,
            set_name: info.set_name,
            data: null,
        },
    };
  
    cmd.content = getContentSysSetAddressingRuleExport(cmd.info);

    return cmd;
}

// content
export function getContentSysSetModify(info) {
  let content =
    'site_name: ' +
    String(info.data.site_name) +
    ', use_dtls: ' +
    String(info.data.use_dtls) +
    ', use_database: ' +
    String(info.data.use_database) +
    ', use_ldap: ' +
    String(info.data.use_ldap) +
    ', use_radius: ' +
    String(info.data.use_radius) +
    ', login_fail_count: ' +
    String(info.data.login_fail_count) +
    ', login_limit_time: ' +
    String(info.data.login_limit_time) +
    ', password_valid_days: ' +
    String(info.data.password_valid_days) +
    ', hoa_range_type: ' +
    String(info.data.hoa_range_type) +
    ', hoa_range_start: ' +
    String(info.data.hoa_range_start) +
    ', hoa_range_end: ' +
    String(info.data.hoa_range_end) +
    ', hoa_range_option_value: ' +
    String(info.data.hoa_range_option_value) +
    ', bua_range_type: ' +
    String(info.data.bua_range_type) +
    ', bua_range_start: ' +
    String(info.data.bua_range_start) +
    ', bua_range_end: ' +
    String(info.data.bua_range_end) +
    ', bua_range_option_value: ' +
    String(info.data.bua_range_option_value) +
    ', sgw_keep_alive_try_count: ' +
    String(info.data.sgw_keep_alive_try_count) +
    ', sgw_keep_alive_time_interval: ' +
    String(info.data.sgw_keep_alive_time_interval) +
    ', sgw_tunnel_create_traffic_limit: ' +
    String(info.data.sgw_tunnel_create_traffic_limit) +
    ', sgw_pmtud_use: ' +
    String(info.data.sgw_pmtud_use) +
    ', sgw_tunnel_sync_interval: ' +
    String(info.data.sgw_tunnel_sync_interval) +
    ', device_keep_alive_try_count: ' +
    String(info.data.device_keep_alive_try_count) +
    ', device_keep_alive_time_interval: ' +
    String(info.data.device_keep_alive_time_interval) +
    ', device_bind_update_try_count: ' +
    String(info.data.device_bind_update_try_count) +
    ', device_bind_update_time_interval: ' +
    String(info.data.device_bind_update_time_interval) +
    ', device_status_file_write_use: ' +
    String(info.data.device_status_file_write_use) +
    ', device_status_file_write_interval: ' +
    String(info.data.device_status_file_write_interval) +
    ', location_determinant_mode: ' +
    String(info.data.location_determinant_mode) +
    ', device_status_file_write_path: ' +
    String(info.data.device_status_file_write_path) +
    ', idevice_monitoring_use: ' +
    String(info.data.idevice_monitoring_use) +
    ', idevice_monitoring_interval: ' +
    String(info.data.idevice_monitoring_interval) +
    ', dek_expire_period: ' +
    String(info.data.dek_expire_period) +
    ', dek_refresh_margin: ' +
    String(info.data.dek_refresh_margin) +
    ', log_monitoring_interval: ' +
    String(info.data.log_monitoring_interval) +
    ', dashboard_monitoring_interval: ' +
    String(info.data.dashboard_monitoring_interval) +
    ', allow_external_device_reg: ' +
    String(info.data.allow_external_device_reg);
  return content;
}

export function getContentSysSetHoaModify(info) {
  let content =
    'hoa_range_type: ' +
    String(info.data.hoa_range_type) +
    ', hoa_range_start: ' +
    String(info.data.hoa_range_start) +
    ', hoa_range_end: ' +
    String(info.data.hoa_range_end) +
    ', hoa_range_option_value: ' +
    String(info.data.hoa_range_option_value);
  return content;
}

export function getContentSysSetBuaModify(info) {
  let content =
    'bua_range_type: ' +
    String(info.data.bua_range_type) +
    ', bua_range_start: ' +
    String(info.data.bua_range_start) +
    ', bua_range_end: ' +
    String(info.data.bua_range_end) +
    ', bua_range_option_value: ' +
    String(info.data.bua_range_option_value);
  return content;
}

export function getContentSysSetLocationTagModify(info) {
  const tags = info.data|| [];
  const tagStrings = tags.map(tag => `{Id: ${tag.Id}, Name: ${tag.Name}}`);
  let content = 'Tag. ' + tagStrings.join(', ');
  return content; 
}

export function getContentSysSetProtocolModify(info) {
  let content =
    'Protocol Map. []'
  return content;
}

export function getContentSysSetAddressingRuleCreate(info) {
  const rulesStr = (info.data.rules || []).map(r => {
    const octetsStr = (r.octets || []).map(o =>
      `{Seq: ${o.seq}, Octet: ${o.octet_name}, Type: ${o.input_type}, Start: ${o.start_val}, End: ${o.end_val}, Formula: ${o.formula}, result_start: ${o.result_start}, result_end: ${o.result_end}}`
    ).join(', ');
    return `{Priority: ${r.priority}, Name: ${r.rule_name}, Desc: ${r.description}, Octets: [${octetsStr}]}`;
  }).join(', ');

  let content = 'Addressing Rule Set. Set Name: ' + String(info.data.set_name) +
    ', Description: '+ String(info.data.description) +
    ', Rules: [' + rulesStr + ']';
  return content;
}

export function getContentSysSetAddressingRuleCopy(info) {
  let content = 'Addressing Rule Set Copy. ' + String(info.data.set_name) + '(' + String(info.data.addr_id) + '). ';
  return content;
}

export function getContentSysSetDeleteAddressingRule(info) {
    let content = 'Addressing Rule Set Delete. ' + String(info.set_name) + '(' + String(info.addr_id) + ')';
    return content;
}

export function getContentSysSetAddressingRuleModify(info) {
  const rulesStr = (info.data.rules || []).map(r => {
    const octetsStr = (r.octets || []).map(o =>
      `{Seq: ${o.seq}, Octet: ${o.octet_name}, Type: ${o.input_type}, Start: ${o.start_val}, End: ${o.end_val}, Formula: ${o.formula}, result_start: ${o.result_start}, result_end: ${o.result_end}}`
    ).join(', ');
    return `{ID: ${r.id}, Priority: ${r.priority}, Name: ${r.rule_name}, Desc: ${r.description}, Octets: [${octetsStr}]}`;
  }).join(', ');

  let content = 'Addressing Rule Set. ID: (' + String(info.data.id) + ')' +
    ', Set Name: ' + String(info.data.set_name) +
    ', Description: ' + String(info.data.description) +
    ', Rules: [' + rulesStr + ']';
  return content;
}

export function getContentSysSetAddressingRuleExport(info) {
    let content = 'Addressing Rule Set Export. ' + String(info.set_name) + '(' + String(info.id) + ')';
    return content;
}