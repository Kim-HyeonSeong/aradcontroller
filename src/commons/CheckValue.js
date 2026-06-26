import * as CstDef from './CstDef.js';

export function ChkIsEnable(val) {
    if (val === CstDef.MODE_ENABLE) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsDisable(val) {
    if (val === CstDef.MODE_DISABLE) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsSysOn(val) {
    if (val === CstDef.STS_SYS_ON) {
        return true;
    } else {
        return false;
    }
}
export function ChkIsSysOff(val) {
    if (val === CstDef.STS_SYS_OFF) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsAliveUp(val) {
    if (val === CstDef.STS_ALIVE_UP) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsAliveDown(val) {
    if (val === CstDef.STS_ALIVE_DOWN) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsTnlUp(val) {
  if (val == CstDef.STS_TNL_UP) {
    return true;
  } else {
    return false;
  }
}

export function ChkIsTnlDown(val) {
  if (val == CstDef.STS_TNL_DOWN) {
    return true;
  } else {
    return false;
  }
}

export function ChkIsIotMon(val) {
    if (val === CstDef.STS_IOT_MON) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsIotNoMon(val) {
    if (val === CstDef.STS_IOT_NOMON) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsIotAlive(val) {
    if (val === CstDef.STS_IOT_MON_ALIVE) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsIotDead(val) {
    if (val === CstDef.STS_IOT_MON_DEAD) {
        return true;
    } else {
        return false;
    }
}

export function ChkIsIotSelNoMON(val) {
    if (val === 3) {
        return true;
    } else {
        return false;
    }
}
