import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiSysSet from './BulkCmdApiSystemSetting';

export function applyCmdListSysSetPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION_REBOOT) {
    ret = BulkCmdApiSysSet.rebootSystemSetting();
  } if (cmd.action === CstDef.NEW_BULK_ACTION_ADDRESSING_RULE) {
    ret = BulkCmdApiSysSet.createAddressingRuleSet(cmd.info);
  } if (cmd.action === CstDef.NEW_BULK_ACTION_COPY) {
    ret = BulkCmdApiSysSet.copyAddressingRuleSet(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListSysSetDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION_ADDRESSING_RULE) {
    ret = await BulkCmdApiSysSet.deleteAddressingRuleSet(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSysSetGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSysSet.showSystemSetting(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_INTF) {
    ret = await BulkCmdApiSysSet.showSystemSettingIntf(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_SITE_NAME) {
    ret = await BulkCmdApiSysSet.showSystemSettingSiteName();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOCATION_TAG) {
    ret = await BulkCmdApiSysSet.getLocationInfo();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_SYS_PROTOCOL) {
    ret = await BulkCmdApiSysSet.getProtocolInfo();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_SYS_AVAILABLE_PROTO) {
    ret = await BulkCmdApiSysSet.getAvailableProtoInfo(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ADDRESSING_RULE) {
    ret = await BulkCmdApiSysSet.showAddressingRuleSet();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_TEMPLATE) {
    ret = await BulkCmdApiSysSet.downloadAddrRuleSetTemplate();
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_EXPORT) {
    ret = await BulkCmdApiSysSet.exportAddressingRuleSet(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListSysSetPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiSysSet.modifySystemSetting(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_HOA) {
    ret = await BulkCmdApiSysSet.modifySystemSettingHoa(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_BUA) {
    ret = await BulkCmdApiSysSet.modifySystemSettingBua(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_LOCATION_TAG) {
    ret = await BulkCmdApiSysSet.modifySystemSettingLocationInfo(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_SYS_PROTOCOL) {
    ret = await BulkCmdApiSysSet.modifySystemSettingProtocolInfo(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_ADDRESSING_RULE) {
    ret = await BulkCmdApiSysSet.modifyAddressingRuleSet(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
