const encryption_mode = [
    {
      'id' : '0',
      'name' : 'SPN'
    },
    {
      'id' : '1',
      'name' : 'AES(fftun)'
    },
    {
      'id' : '2',
      'name' : 'IPSEC'
    },
    {
      'id' : '3',
      'name' : 'IPSEC-with-IKE'
    }
]

export const getEncyptModeArray = () => {
    return encryption_mode
}
  
export const getEncyptMode = (id) => {
    let result = '';
    encryption_mode.forEach((el) => {
      if (el.id === id) {
        result = el.id; // id 값만 반환하도록 수정
      }
    });
    return result;
};
  
export const showEditEncyptMode = (val) => {
    if (val.id === '2' || val.id === '3') {
      return true;
    }
    return false;
};

const lifetime_unit = [
    {
        'id': 1,
        'name': 'Hours'
    },
    {
        'id': 2,
        'name': 'Days'
    }
]

export const getTimeUnit = (id) => {
    let result = '';
    lifetime_unit.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfTimeUnit = () => {
    return lifetime_unit.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForTimeUnit = (name) => {
    let result = 0;
    lifetime_unit.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ike_version = [
    {
        'id': 1,
        'name': 'IKEv1'
    },
]

export const getIkeVersion = (id) => {
    let result = '';
    ike_version.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIkeVersion = () => {
    return ike_version.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIkeVersion = (name) => {
    let result = 0;
    ike_version.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ike_authentication_type = [
    {
        'id': 1,
        'name': 'Pre-shared Key'
    }
]

export const getIkeAuthType = (id) => {
    let result = '';
    ike_authentication_type.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIkeAuthType = () => {
    return ike_authentication_type.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIkeAuthType = (name) => {
    let result = 0;
    ike_authentication_type.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ike_exchange_mode = [
    {
        'id': 1,
        'name': 'BASE'
    },
    {
        'id': 2,
        'name': 'MAIN'
    },
    // {
    //   'id': 4,
    //   'name': 'AGGRESSIVE'
    // }
]

export const getIkeExMode = (id) => {
    let result = '';
    ike_exchange_mode.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIkeExMode = () => {
    return ike_exchange_mode.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIkeExMode = (name) => {
    let result = 0;
    ike_exchange_mode.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const vpn_types = [
    {
        'id' : 1,
        'name' : 'Gateway'
    },
    {
        'id' : 2,
        'name' : 'Client'
    }
]

export const getVpnType = (id) => {
    let result = '';
    vpn_types.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfVpnType = () => {
    return vpn_types.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForVpnType = (name) => {
    let result = 0;
    vpn_types.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const excepted_server = [
    {
        'id' : 1,
        'name' : 'Yes'
    },
    {
        'id' : 2,
        'name' : 'No'
    }
]

export const getExceptedServer = (id) => {
    let result = '';
    excepted_server.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfExceptedServer = () => {
    return excepted_server.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForExceptedServer = (name) => {
    let result = 0;
    excepted_server.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const dh_groups = [
    { 'id': 14, 'name': 'MODP2048' },
    { 'id': 15, 'name': 'MODP3072' },
    { 'id': 16, 'name': 'MODP4096' },
    { 'id': 17, 'name': 'MODP6144' },
    { 'id': 18, 'name': 'MODP8192' },
    { 'id': 1, 'name': 'MODP768' },
    { 'id': 2, 'name': 'MODP1024' },
    { 'id': 5, 'name': 'MODP1536' }
];

export const getDHGroupOption = (id) => {
    let result = '';
    dh_groups.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfDHGroupOption = () => {
    return dh_groups.map(el => ({ value: el.id, label: el.name }));
};

export const getValueForDHGroupOption = (name) => {
    let result = 0;
    dh_groups.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
};

const ike_authentication_mode = [
    {
        'id': 6,
        'name': 'SHA2_512'
    },
    {
        'id': 1,
        'name': 'MD5'
    },
    {
        'id': 2,
        'name': 'SHA'
    },
    {
        'id': 4,
        'name': 'SHA2_256'
    },
    {
        'id': 5,
        'name': 'SHA2_384'
    }
]

export const getIkeAuthMode = (id) => {
    let result = '';
    ike_authentication_mode.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIkeAuthMode = () => {
    return ike_authentication_mode.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIkeAuthMode = (name) => {
    let result = 0;
    ike_authentication_mode.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    }
    );
    return Number(result);
}

const ipsec_authentication_mode = [
  {
      'id': 32,
      'name': 'HMAC_SHA2_512'
    },
    {
      'id': 32768,
      'name': 'NONE'
    },
    {
      'id': 1,
      'name': 'HMAC_MD5'
    },
    {
      'id': 2,
      'name': 'HMAC_SHA1'
    },
    {
      'id': 4,
      'name': 'KPDK'
    },
    {
      'id': 8,
      'name': 'HMAC_SHA2_256'
    },
    {
      'id': 16,
      'name': 'HMAC_SHA2_384'
    }
]

export const getIPSECAuthMode = (id) => {
    let result = [];
    ipsec_authentication_mode.forEach((el) => {
        // 비트 연산을 사용하여 해당 ID에 포함된 모든 모드를 체크
        if (el.id & id) {
            result.push(el.name);
        }
    });
    return result;  // 여러 개의 이름을 배열로 반환
};

export const getListOfIPSECAuthMode = () => {
    return ipsec_authentication_mode.map(el => ({ value: el.id, label: el.name }));
};

export const getValueForIPSECAuthMode = (name) => {
    let result = 0;
    ipsec_authentication_mode.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ipsec_encryption_mode = [
    {
      'id': 2,
      'name': 'AES256'
    },
    {
      'id': 4,
      'name': 'DES_IV64'
    },
    {
      'id': 16,
      'name': '3DES'
    },
    {
      'id': 128,
      'name': 'BLOWFISH'
    },
    {
      'id': 512,
      'name': 'RC4'
    },
    {
      'id': 1024,
      'name': 'CAMELLIA'
    },
    {
      'id': 1,
      'name': 'AES128'
    },
    {
      'id': 32,
      'name': 'RC5'
    },
    {
      'id': 64,
      'name': 'CAST'
    },
    {
      'id': 256,
      'name': 'DES_IV32'
    },
    {
      'id': 2048,
      'name': 'TWOFISH'
    },
    {
      'id': 32768,
      'name': 'NULL'
    },
    {
      'id': 8,
      'name': 'DES'
    }
]

export const getIpsecEncryptMode = (id) => {
    let result = [];
    ipsec_encryption_mode.forEach((el) => {
        if (el.id & id) {
            result.push(el.name);
        }
    })
    return result
} 

export const getListOfIpsecEncryptMode = () => {
    return ipsec_encryption_mode.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIpsecEncryptMode = (name) => {
    let result = 0;
    ipsec_encryption_mode.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ike_encryption_mode = [
    // {
    //     'id': 1,
    //     'name': 'DES'
    // },
    // {
    //     'id': 3,
    //     'name': 'BLOWFISH'
    // },
    {
        'id': 5,
        'name': '3DES'
    },
    // {
    //     'id': 6,
    //     'name': 'CAST'
    // },
    {
        'id': 7,
        'name': 'AES'
    },
    {
        'id': 8,
        'name': 'CAMELLIA'
    }
]

export const getIkeEncryptMode = (id) => {
    let result = '';
    ike_encryption_mode.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIkeEncryptMode = () => {
    return ike_encryption_mode.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIkeEncryptMode = (name) => {
    let result = 0;
    ike_encryption_mode.forEach((el) => {
        if (el.name === name) {
            result = el.id;
        }
    });
    return Number(result);
}

const ipsec_protocols = [
    {
        'id': 4,
        'name': 'IP Compression(not used)'
    },
    {
        'id': 1,
        'name': 'ESP'
    },
    {
        'id': 2,
        'name': 'AH'
    },
    {
        'id': 3,
        'name': 'ESP+AH'
    }
]

export const getIPSECProtocolArray = () => {
    return ipsec_protocols
}

export const getIPSECProtocol = (id) => {
    let result = '';
    ipsec_protocols.forEach((el) => {
        if (el.id === id) {
            result = el.name;
        }
    });
    return result;
}

export const getListOfIpsecProtocol = () => {
    return ipsec_protocols.map(el => ({ value: el.id, label: el.name }));
}

export const getValueForIpsecProtocol = (name) => {
    let result = 0;
    ipsec_protocols.forEach((el) => {
      if (el.name === name) {
          result = el.id;
      }
    });
    return Number(result);
}

export const getTypeOfIpAddr = (id) => {
    let result = ''
    if (id === 1) {
      result = 'default(HoA)'
    }
    return result
}

export const getValueForTypeOfIpAddr = (name) => {
    let result = 0
    if (name === 'default(HoA)') {
      result = 1
    }
    return result
}