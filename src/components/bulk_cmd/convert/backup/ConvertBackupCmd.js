import * as CstDef from '../../../../commons/CstDef';

export function getBackupContShowAllToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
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

export function getBackupContCreateToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  cmd.content = getContentCreateBackupCont();

  return cmd;
}

export function getBackupContUploadToBulkCmd(file) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_POST,
    action: CstDef.NEW_BULK_ACTION_UPLOAD,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      file: file,
      data: null,
    },
  };

  cmd.content = getContentUploadBackupCont(cmd.info);

  return cmd;
}

export function getBackupContDownloadToBulkCmd(backup) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_GET,
    action: CstDef.NEW_BULK_ACTION_DOWNLOAD,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      backup_id: backup.id,
      backup_file: backup.db_file,
      data: null,
    },
  };

  cmd.content = getContentDownloadBackupCont(cmd.info);

  return cmd;
}

export function getBackupContDeleteToBulkCmd(backup) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_DELETE,
    action: CstDef.NEW_BULK_ACTION,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      backup_id: backup.id,
      backup_file: backup.db_file,
      data: null,
    },
  };

  cmd.content = getContentDeleteBackupCont(cmd.info);

  return cmd;
}

export function getBackupContRestoreToBulkCmd(backup) {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_RESTORE,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      backup_id: backup.id,
      backup_file: backup.db_file,
      data: null,
    },
  };

  cmd.content = getContentRestoreBackupCont(cmd.info);

  return cmd;
}

export function getBackupContInitialToBulkCmd() {
  let cmd = {
    seq_id: 0,
    category: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
    content: '',
    method: CstDef.BULK_METHOD_PUT,
    action: CstDef.NEW_BULK_ACTION_INITIAL,
    fail: CstDef.BULK_FAIL_STOP,
    rollback: CstDef.BULK_ROLLBACK_SKIP,
    result: CstDef.BULK_PROC_DEFAULT,
    msg: '',
    info: {
      data: null,
    },
  };

  cmd.content = getContentInitialBackupCont();

  return cmd;
}

// content
export function getContentCreateBackupCont() {
  let content = '';
  return content;
}

export function getContentDownloadBackupCont(info) {
  let content =
    'Download. ' +
    String(info.backup_file) +
    '(' +
    String(info.backup_id) +
    ')';
  return content;
}

export function getContentDeleteBackupCont(info) {
  let content = String(info.backup_file) + '(' + String(info.backup_id) + ')';
  return content;
}

export function getContentRestoreBackupCont(info) {
  let content =
    'Controller DB 복원. ' +
    String(info.backup_file) +
    '(' +
    String(info.backup_id) +
    ')';
  return content;
}

export function getContentUploadBackupCont(info) {
  let content =
    'file: {' +
    'name: ' +
    String(info.file.name) +
    ', size: ' +
    String(info.file.size) +
    ', type: ' +
    String(info.file.type) +
    '} ';

  return content;
}

export function getContentInitialBackupCont() {
  let content = 'Controller DB 초기화. ';
  return content;
}
