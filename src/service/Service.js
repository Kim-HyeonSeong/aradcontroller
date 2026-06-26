export function getUserInfo() {
    const userInfoString = sessionStorage.getItem('user_info');
    if (userInfoString) {
        return JSON.parse(userInfoString); // 문자열을 객체로 변환
    }
    return null;
}

export function setUserInfo(userInfo) {
    sessionStorage.setItem('user_info', userInfo);
}

export function getUserName() {
    const userInfo = getUserInfo();
    if (userInfo == null) {
        return null;
    }
    return String(userInfo.name);
}

export function setUserName(name) {
    const userInfo = getUserInfo();
    userInfo.name = name;
    setUserInfo(userInfo);
}

export function getUserId() {
    const userInfo = getUserInfo();
    if (userInfo && userInfo.id) { // userInfo가 null이 아니고, userInfo.id가 존재할 경우
        return String(userInfo.id); // userInfo.id를 문자열로 반환
    }
    return null;
}

export function getIsAdmin() {
    const userInfo = getUserInfo();
    if (userInfo == null) {
        return false;
    }
    if (userInfo.perm === 1) {
        return true;
    }
    return false;
}

export function getIsNotAdmin() {
    const userInfo = getUserInfo();
    if (userInfo == null) {
        return true;
    }
    if (userInfo.perm === 2 || userInfo.perm === 3) {
        return true;
    }
    return false;
}

export function getAllowSetting() {
    const userInfo = getUserInfo();
    if (userInfo == null) {
        return false;
    }
    if (userInfo.perm === 1 || userInfo.perm === 2) {
        return true;
    }
    return false;
}
  
export async function getDigestPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hash));
    const hashHex = hashArray
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    return hashHex;
}
  
  