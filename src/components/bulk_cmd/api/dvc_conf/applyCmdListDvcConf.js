import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiDvcConfLoginOpt from './BulkCmdApiDvcConfLoginOpt';
import * as BulkCmdApiDvcConfNetEnv from './BulkCmdApiDvcConfNetEnv';
import * as BulkCmdApiDvcConfAddiFunc from './BulkCmdApiDvcConfAddiFunc';

export function applyCmdListDvcConfNetEnvPost(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    return ret;
}
  
export function applyCmdListDvcConfNetEnvDelete(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    return ret;
}
  
export async function applyCmdListDvcConfNetEnvGet(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    if (cmd.action === CstDef.NEW_BULK_ACTION) {
      ret = await BulkCmdApiDvcConfNetEnv.showDvcConfNetEnv(cmd.info);
    } else {
      ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    }
    if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
      ret.msg = '조회 실패';
    }
    return ret;
}
  
export async function applyCmdListDvcConfNetEnvPut(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    if (cmd.action === CstDef.NEW_BULK_ACTION) {
      ret = await BulkCmdApiDvcConfNetEnv.modifyDvcConfNetEnv(cmd.info);
    } else {
      ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    }
    return ret;
}
  
export function applyCmdListDvcConfLoginOptPost(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    return ret;
}
  
export function applyCmdListDvcConfLoginOptDelete(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    return ret;
}
  
export async function applyCmdListDvcConfLoginOptGet(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    if (cmd.action === CstDef.NEW_BULK_ACTION) {
      ret = await BulkCmdApiDvcConfLoginOpt.showDvcConfLoginOpt(cmd.info);
    } else {
      ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    }
    if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
      ret.msg = '조회 실패';
    }
    return ret;
}
  
export async function applyCmdListDvcConfLoginOptPut(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    if (cmd.action === CstDef.NEW_BULK_ACTION) {
      ret = await BulkCmdApiDvcConfLoginOpt.modifyDvcConfLoginOpt(cmd.info);
    } else {
      ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    }
    return ret;
}
  
export function applyCmdListDvcConfAddiFuncPost(cmd) {
    let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
    return ret;
}
  
export function applyCmdListDvcConfAddiFuncDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  return ret;
}

export async function applyCmdListDvcConfAddiFuncGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcConfAddiFunc.showDvcConfAddiFunc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListDvcConfAddiFuncPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDvcConfAddiFunc.modifyDvcConfAddiFunc(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  return ret;
}
  

