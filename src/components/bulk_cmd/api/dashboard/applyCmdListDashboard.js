import * as CstDef from '../../../../commons/CstDef';
import * as BulkCmdApiDashboard from './BulkCmdApiDashboard';

export async function applyCmdListDashboardPost(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };

  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';

  return ret;
}

export async function applyCmdListDashboardDelete(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };

  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';

  return ret;
}

export async function applyCmdListDashboardGet(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };
  if (cmd.action === CstDef.NEW_BULK_ACTION) {
    ret = await BulkCmdApiDashboard.showDashboardBrief(cmd.info);
  } else {
    ret.msg = 'Invalid Action(' + String(cmd.action) + ')';
  }
  if (ret.result === CstDef.BULK_PROC_FAIL && ret.msg === '') {
    ret.msg = '조회 실패';
  }
  return ret;
}

export async function applyCmdListDashboardPut(cmd) {
  let ret = { result: CstDef.BULK_PROC_FAIL, msg: '' };

  ret.msg = 'Invalid Action(' + String(cmd.action) + ')';

  return ret;
}
