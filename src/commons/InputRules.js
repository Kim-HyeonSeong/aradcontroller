export function checkRuleId(id) {
    let ret = true;
    let str = '';

    // 시작은 영문자만 입력
    var validStart = /^[a-zA-Z]/;
    if (!validStart.test(id)) {
        ret = false;
        str = '아이디의 시작은 영문자만 입력 할수 있습니다.';
    }
    // 영문자와 숫자 입력
    var idValidRule = /^[a-zA-Z0-9]{4,12}$/;
    // var idValidRule = /^(?=.*[a-zA-Z])(?=.*[0-9]).{4,12}$/;
    if (!idValidRule.test(id)) {
        ret = false;
        str = '영문자 또는 영문자와 숫자 조합 4~12자';
        return { ret, str };
    }
    return { ret, str };
}

export function checkIdSpecialWord(id) {
    let ret = true;
    let str = '';
    let UpperPassword = id.toUpperCase();

    let specialWords = ['ARAD', 'ARA1000', 'ARA100'];

    for (let word of specialWords) {
        if (UpperPassword.includes(word)) {
            ret = false;
            str = '특정 단어를 암호에 사용할수 없습니다(' + word + ').';
            return { ret, str };
        }
    }
    return { ret, str };
}

export function checkRuleIdUsable(idList, id) {
    let ret = true;
    let str = '';
    for (let account of idList) {
        if (account.admin_login_id === id) {
        ret = false;
        str = '아이디가 사용중입니다.';
        break;
        }
    }
    return { ret, str };
}

export function checkRulePw(password) {
    let ret = true;
    let str = '';
    const errors = []; // 실패 원인을 저장할 배열
    
    var pwValidRule = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^*+=-]).{8,12}$/;
    if (!pwValidRule.test(password)) {
        ret = false;
        str = '영문자, 숫자, 특수문자 조합 8~12자';

        // 길이가 적절할 경우 상세한 실패 원인 확인
        if (password.length >= 8 && password.length <= 12) {
            // 1. 영문자 확인
            var rule = /^(?=.*[a-zA-Z]).{1,12}$/;
            if (!rule.test(password)) {
                errors.push('영문자 미입력');
            }

            // 2. 숫자 확인
            rule = /^(?=.*[0-9]).{1,12}$/;
            if (!rule.test(password)) {
                errors.push('숫자 미입력');
            }

            // 3. 특수문자 확인
            rule = /^(?=.*[!@#$%^*+=-]).{1,12}$/;
            if (!rule.test(password)) {
                errors.push('특수문자 미입력');
            }

            // 실패 원인을 조합하여 메시지 생성
            if (errors.length > 0) {
                str += `: ${errors.join(', ')}`; // 실패 원인을 콤마로 구분
            }
        }

        return { ret, str }; // 조건에 맞지 않으면 반환
    }

    var data = checkRuleRepeatChar(password);
    if (data.ret !== true) {
        ret = data.ret;
        str = data.str;
        return { ret, str };
    }

    var data2 = checkRuleSequentialChar(password);
    if (data2.ret !== true) {
        ret = data2.ret;
        str = data2.str;
        return { ret, str };
    }

    return { ret, str };
}

export function checkRuleUserPw(password) {
    let ret = true;
    let str = '';
    var pwValidRule = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^*+=-]).{6,16}$/;
    if (!pwValidRule.test(password)) {
        ret = false;
        str = '영문자, 숫자, 특수문자 조합 8~12자';
    }

    return { ret, str };
}

export function checkRuleRepeatChar(char) {
    let ret = true;
    let str = '';
    var repeatRule = /(.)\1\1\1+/;
    if (repeatRule.test(char)) {
        ret = false;
        str = '같은 문자/숫자를 4번이상 반복 사용할 수 없습니다.';
    }
    return { ret, str };
}

export function checkRuleSequentialChar(char) {
    let ret = true;
    let str = '';

    if (char.length < 4) {
        return { ret, str };
    }
    for (let i = 0; i <= char.length - 4; i++) {
        let c1 = parseInt(char.charCodeAt(i));
        let c2 = parseInt(char.charCodeAt(i + 1));
        let c3 = parseInt(char.charCodeAt(i + 2));
        let c4 = parseInt(char.charCodeAt(i + 3));

        // digit
        if (checkAllDigitByAscii(c1, c2, c3, c4) === true) {
        if (c1 + 1 === c2 && c2 + 1 === c3 && c3 + 1 === c4) {
            ret = false;
            str = '연속적인 숫자를 4번이상 사용할 수 없습니다.';
            return { ret, str };
        }
        }
        // Uppercase
        if (checkAllUppercaseByAscii(c1, c2, c3, c4) === true) {
        if (c1 + 1 === c2 && c2 + 1 === c3 && c3 + 1 === c4) {
            ret = false;
            str = '연속적인 문자를 4번이상 사용할 수 없습니다.';
            return { ret, str };
        }
        }
        // Lowercase
        if (checkAllLowercaseByAscii(c1, c2, c3, c4) === true) {
        if (c1 + 1 === c2 && c2 + 1 === c3 && c3 + 1 === c4) {
            ret = false;
            str = '연속적인 문자를 4번이상 사용할 수 없습니다.';
            return { ret, str };
        }
        }
    }

    return { ret, str };
}

export function checkAllDigitByAscii(c1, c2, c3, c4) {
    if (c1 < 48 || c1 > 57) {
        return false;
    }
    if (c2 < 48 || c2 > 57) {
        return false;
    }
    if (c3 < 48 || c3 > 57) {
        return false;
    }
    if (c4 < 48 || c4 > 57) {
        return false;
    }
    return true;
}

export function checkAllUppercaseByAscii(c1, c2, c3, c4) {
    if (c1 < 65 || c1 > 90) {
        return false;
    }
    if (c2 < 65 || c2 > 90) {
        return false;
    }
    if (c3 < 65 || c3 > 90) {
        return false;
    }
    if (c4 < 65 || c4 > 90) {
        return false;
    }
    return true;
}

export function checkAllLowercaseByAscii(c1, c2, c3, c4) {
    if (c1 < 97 || c1 > 122) {
        return false;
    }
    if (c2 < 97 || c2 > 122) {
        return false;
    }
    if (c3 < 97 || c3 > 122) {
        return false;
    }
    if (c4 < 97 || c4 > 122) {
        return false;
    }
    return true;
}

export function checkSpecialWord(password, id) {
    let ret = true;
    let str = '';
    let UpperPassword = password.toUpperCase();

    // ID가 null이 아닌 경우에만 ID 체크 수행
    if (id !== null) {
        if (UpperPassword.includes(id.toUpperCase())) {
            ret = false;
            str = '아이디를 암호에 사용할수 없습니다(' + String(id) + ').';
            return { ret, str };
        }
    }
    
    let specialWords = ['ARAD', 'ARA1000', 'ARA100', 'ADMIN'];
    for (let word of specialWords) {
        if (UpperPassword.includes(word)) {
        ret = false;
        str = '특정 단어를 암호에 사용할수 없습니다(' + word + ').';
        return { ret, str };
        }
    }
    return { ret, str };
}

export function checkRulePwConfirm(orgPw, confirm) {
    let ret = true;
    let str = '';
    if (confirm !== orgPw) {
        ret = false;
        str = '비밀번호가 일치하지 않습니다.';
    }
    return { ret, str };
}

export function checkRuleName(name) {
    let ret = true;
    let str = '';
    var nameValidRule = /^(?=.{3,12}$).*/;
    if (!nameValidRule.test(name)) {
        ret = false;
        str = '3~12자 이름 입력';
    }
    return { ret, str };
}

export function checkRuleIpType(ip) {
    let ret = true;
    let str = '';
    const regexExp =
        /^(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])$/gi;
    if (!regexExp.test(ip)) {
        ret = false;
        str = 'ip 형식이 맞지 않습니다.';
    }
    return { ret, str };
}

export function checkRulePermitIp(ip, permit) {
    let ret = true;
    let str = '';

    // 길이 0은 true
    if (ip.length === 0) {
        console.log('IP 길이 0: true');
        return { ret, str };
    }

    // 시작은 숫자만 입력
    const validStart = /^[0-9]/;
    if (!validStart.test(ip)) {
        ret = false;
        str = 'IP의 시작은 숫자만 입력할 수 있습니다.';
        return { ret, str };
    }

    // 숫자, '.', '-'만 입력 가능
    const validText = /^[0-9.-]*$/;
    if (!validText.test(ip)) {
        ret = false;
        str = "숫자, '.', '-'만 입력할 수 있습니다.";
        return { ret, str };
    }

    // 끝은 숫자만 입력
    const validEnd = /[0-9]$/;
    if (!validEnd.test(ip)) {
        ret = false;
        str = 'IP의 끝은 숫자만 입력할 수 있습니다.';
        return { ret, str };
    }

    // 한 구간만 설정 가능
    const arr = ip.split('-');
    console.log('IP 분리:', arr);

    if (arr.length > 2) {
        ret = false;
        str = '한 구간만 설정 가능합니다.';
        return { ret, str };
    }

    // IP 형식 체크
    for (let ip of arr) {
        const result = checkRuleIpType(ip);
        if (!result.ret) {
            ret = false;
            str = result.str;
            return { ret, str };
        }
    }

    // **permit이 true일 경우 반드시 범위 형식이어야 함**
    if (permit === true && arr.length !== 2) {
        ret = false;
        str = 'IP를 범위로 입력해야 합니다.';
        return { ret, str };
    }

    // 구간인 경우 IP 범위 체크
    if (arr.length === 2) {
        const startUint = ipToUint(arr[0]);
        const endUint = ipToUint(arr[1]);

        if (startUint >= endUint) {
            ret = false;
            str = '시작 IP가 끝 IP보다 같거나 큽니다.';
            return { ret, str };
        }
    }

    return { ret, str };
}

export function checkRuleIpPrefix(ip, range) {
    let ret = true;
    let str = '';

    // 길이 0은 false
    if (ip.length === 0) {
        ret = false;
        str = 'IP를 입력해야 합니다.';
        return { ret, str };
    }

    // 시작은 숫자만 입력
    const validStart = /^[0-9]/;
    if (!validStart.test(ip)) {
        ret = false;
        str = 'IP의 시작은 숫자만 입력할 수 있습니다.';
        return { ret, str };
    }

    // 숫자, '.', '/' 또는 '-'만 입력 가능
    const validText = /^[0-9./-]*$/;
    if (!validText.test(ip)) {
        ret = false;
        str = "숫자, '.', '/', '-'만 입력할 수 있습니다.";
        return { ret, str };
    }

    // 끝은 숫자만 입력
    const validEnd = /[0-9]$/;
    if (!validEnd.test(ip)) {
        ret = false;
        str = 'IP의 끝은 숫자만 입력할 수 있습니다.';
        return { ret, str };
    }

    const arr = ip.split('-');

    if (range === true) {
        // `range`가 true일 경우 범위와 단일 형식 모두 허용

        if (arr.length > 2) {
            // '-'가 두 번 이상 사용된 경우
            ret = false;
            str = 'IP 범위 형식이 잘못되었습니다.';
            return { ret, str };
        }

        if (arr.length === 2) {
            // 범위 형식일 경우
            for (let part of arr) {
                const prefixArr = part.split('/');
                if (prefixArr.length !== 2) {
                    ret = false;
                    str = '형식(IP/Prefix)이 맞지 않습니다.';
                    return { ret, str };
                }

                // IP 형식 확인
                const ipCheck = checkRuleIpType(prefixArr[0]);
                if (!ipCheck.ret) {
                    ret = false;
                    str = ipCheck.str;
                    return { ret, str };
                }

                // Prefix 확인 (범위일 경우 prefix는 반드시 32여야 함)
                const prefix = parseInt(prefixArr[1], 10);
                if (isNaN(prefix) || prefix !== 32) {
                    ret = false;
                    str = '범위 IP에서는 Prefix는 반드시 32여야 합니다.';
                    return { ret, str };
                }
            }

            // 범위 비교
            const startUint = ipToUint(arr[0].split('/')[0]);
            const endUint = ipToUint(arr[1].split('/')[0]);

            if (startUint >= endUint) {
                ret = false;
                str = '시작 IP가 끝 IP보다 같거나 큽니다.';
                return { ret, str };
            }
        } else {
            // 단일 IP/Prefix 형식일 경우
            const prefixArr = ip.split('/');
            if (prefixArr.length !== 2) {
                ret = false;
                str = '형식(IP/Prefix)이 맞지 않습니다.';
                return { ret, str };
            }

            // IP 형식 확인
            const ipCheck = checkRuleIpType(prefixArr[0]);
            if (!ipCheck.ret) {
                ret = false;
                str = ipCheck.str;
                return { ret, str };
            }

            // Prefix 확인
            const prefix = parseInt(prefixArr[1], 10);
            if (isNaN(prefix) || prefix < 0 || prefix > 32) {
                ret = false;
                str = 'Prefix는 0 이상 32 이하여야 합니다.';
                return { ret, str };
            }
        }
    } else {
        // `range`가 false일 경우 단일 IP/Prefix만 허용
        if (arr.length > 1) {
            ret = false;
            str = '범위 형식은 허용되지 않습니다.';
            return { ret, str };
        }

        const prefixArr = ip.split('/');
        if (prefixArr.length !== 2) {
            ret = false;
            str = '형식(IP/Prefix)이 맞지 않습니다.';
            return { ret, str };
        }

        // IP 형식 확인
        const ipCheck = checkRuleIpType(prefixArr[0]);
        if (!ipCheck.ret) {
            ret = false;
            str = ipCheck.str;
            return { ret, str };
        }

        // Prefix 확인
        const prefix = parseInt(prefixArr[1], 10);
        if (isNaN(prefix) || prefix < 0 || prefix > 32) {
            ret = false;
            str = 'Prefix는 0 이상 32 이하여야 합니다.';
            return { ret, str };
        }
    }

    return { ret, str };
}


export function checkRuleIpPort(ip) {
    let ret = true;
    let str = '';
    // 길이 0은 false
    if (ip.length === 0) {
        ret = false;
        str = 'IP를 입력해야 합니다.';
        return { ret, str };
    }
    // 시작은 숫자만 입력
    var validStart = /^[0-9]/;
    
    if (!validStart.test(ip)) {
        ret = false;
        str = 'IP의 시작은 숫자만 입력 할수 있습니다.';
    }
    if (ret === true) {
        // 숫자, ., - 입력
        var validText = /^[0-9.:]*$/;
        if (!validText.test(ip)) {
        ret = false;
        str = "숫자, '.', '/'만 입력 할수 있습니다.";
        }
    }
    if (ret === true) {
        // 끝은 숫자만 입력
        var validEnd = /[0-9]$/;
        if (!validEnd.test(ip)) {
        ret = false;
        str = 'IP의 끝은 숫자만 입력 할수 있습니다.';
        }
    }
    if (ret === true) {
        // 한구간만 설정 가능
        const arr = ip.split(':');
        if (arr.length !== 2) {
        ret = false;
        str = '형식(IP:Port)이 맞지 않습니다.';
        }
        if (ret === true) {
        let data;
        data = checkRuleIpType(arr[0]);
        if (data.ret === true) {
            if (arr[1] < 1 || arr[1] > 65535) {
            ret = false;
            str = 'port 범위는 1~65535입니다.';
            console.log('invalid port');
            }
        } else {
            ret = data.ret;
            str = data.str;
        }
        }
    }
    return { ret, str };
}

export function checkRulePortType(port) {
    let ret = true;
    let str = '';
    // 시작은 숫자만 입력
    var validStart = /^[1-9]/;
    if (!validStart.test(port)) {
        ret = false;
        str = 'port의 시작은 숫자만 입력 할수 있습니다.';
        return { ret, str };
    }
    if (port < 1 || port > 65535) {
        ret = false;
        str = 'port 범위가 맞지 않습니다.(1~65535)';
    }
    return { ret, str };
}
  
 export function checkRuleProtocolPort(port) {
    let ret = true;
    let str = '';
    // 길이 0은 true
    if (port.length === 0) {
        return { ret, str };
    }
    // 시작은 숫자만 입력
    var validStart = /^[1-9]/;
    if (!validStart.test(port)) {
        ret = false;
        str = 'port의 시작은 숫자만 입력 할수 있습니다.';
    }
    if (ret === true) {
        // 숫자, ~ 입력
        var validText = /^[0-9~]*$/;
    if (!validText.test(port)) {
            ret = false;
            str = "숫자, '~'만 입력 할수 있습니다.";
        }
    }
    if (ret === true) {
    // 끝은 숫자만 입력
        var validEnd = /[0-9]$/;
        if (!validEnd.test(port)) {
            ret = false;
            str = 'port의 끝은 숫자만 입력 할수 있습니다.';
        }
    }
    if (ret === true) {
        // 한구간만 설정 가능
        const arr = port.split('~');
        if (arr.length > 2) {
            ret = false;
            str = '한 구간만 설정 가능합니다.';
        }
        if (ret === true) {
            // PORT 형식 체크
            for (let val of arr) {
            let data;
            data = checkRulePortType(val);
            if (data.ret !== true) {
                ret = data.ret;
                str = data.str;
                break;
            }
            }
        }
        if (ret === true) {
            // 구간인 경우 PORT 범위 체크
            if (arr.length === 2) {
            if (Number(arr[0]) >= Number(arr[1])) {
                ret = false;
                str = '시작 port가 끝 port보다 같거나 큽니다.';
            }
            }
        }
    }
    return { ret, str };
}

export function ipToUint(ip) {
    var parts = ip.split('.');
    var res = 0;
    res += parseInt(parts[0], 10) << 24;
    res += parseInt(parts[1], 10) << 16;
    res += parseInt(parts[2], 10) << 8;
    res += parseInt(parts[3], 10);
    res = res >>> 0;
    return res;
}


export function buildPermitIpStr(use_ip_permit, permitIp) {
    let str = '';
    if (use_ip_permit === 'Y' && permitIp.length) {
        permitIp.forEach((ip) => {
        if (str.length) {
            str += ',';
        }
        str += ip;
        });
    }
    return str;
}

const cidrPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/(3[0-2]|[1-2][0-9]|[0-9])$/
const ipPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
const passwordPattern = /^.*(?=^.{8,14}$)(?=.*\d)(?=.*[a-zA-Z])(?=.*[!@#$%^&+=]).*$/

export const isValidIpAddress = (val) => {
     return ipPattern.test(val);
}

export const isValidIpAddressWithEmptyIp = (val) => {
    return ipPattern.test(val) || val === '' || val === '0';
}

export const isValidCidr = (val) => {
    return cidrPattern.test(val);
}

export const isValidPassword = (val) => {
    return passwordPattern.test(val);
}


  