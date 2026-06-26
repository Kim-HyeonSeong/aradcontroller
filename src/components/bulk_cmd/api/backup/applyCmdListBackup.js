import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiBackup from './BulkCmdApiBackup';

export async function applyCmdListBackupPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiBackup.createBackupCont(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_UPLOAD) {
    ret = await BulkCmdApiBackup.uploadBackupCont(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListBackupDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiBackup.deleteBackupCont(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}

export async function applyCmdListBackupGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiBackup.showBackupContAll(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_DOWNLOAD) {
    ret = await BulkCmdApiBackup.downloadBackupCont(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListBackupPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION_RESTORE) {
    ret = await BulkCmdApiBackup.restoreBackupCont(cmd.info);
  } else if (cmd.action === CstDef.NEW_BULK_ACTION_INITIAL) {
    ret = await BulkCmdApiBackup.initialBackupCont(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
