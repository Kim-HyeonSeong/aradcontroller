import * as CstDef from './CstDef.js';

export const SelectAllDeviceTypeOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.DT_SGW_STR,
    value: CstDef.DT_SGW,
    disable: false,
  },
  {
    label: CstDef.DT_ARA1000_48T_STR,
    value: CstDef.DT_ARA1000_48T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD2000_48T_STR,
    value: CstDef.DT_ARAD2000_48T,
    disable: false,
  },
  {
    label: CstDef.DT_AGENT_STR,
    value: CstDef.DT_AGENT,
    disable: false,
  },
  {
    label: CstDef.DT_PGW_STR,
    value: CstDef.DT_PGW,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_3TC_STR,
    value: CstDef.DT_ARAD100_3TC,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_3T_STR,
    value: CstDef.DT_ARAD100_3T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD200_5T_STR,
    value: CstDef.DT_ARAD200_5T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_2T_STR,
    value: CstDef.DT_ARAD100_2T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD900_8TA_STR,
    value: CstDef.DT_ARAD900_8TA,
    disable: false,
  },
  {
    label: CstDef.DT_CCTV_DAHUA_STR,
    value: CstDef.DT_CCTV_DAHUA,
    disable: false,
  },
];

export const SelectSgwTypeOption = [
  // {
  //   label: CstDef.DT_SGW_STR,
  //   value: CstDef.DT_SGW,
  //   disable: false,
  // },
  {
    label: CstDef.DT_ARA1000_48T_STR,
    value: CstDef.DT_ARA1000_48T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD2000_48T_STR,
    value: CstDef.DT_ARAD2000_48T,
    disable: false,
  },
];

export const SelectDeviceTypeOption = [
  {
    label: CstDef.DT_PGW_STR,
    value: CstDef.DT_PGW,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_3TC_STR,
    value: CstDef.DT_ARAD100_3TC,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_3T_STR,
    value: CstDef.DT_ARAD100_3T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD200_5T_STR,
    value: CstDef.DT_ARAD200_5T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD100_2T_STR,
    value: CstDef.DT_ARAD100_2T,
    disable: false,
  },
  {
    label: CstDef.DT_ARAD900_8TA_STR,
    value: CstDef.DT_ARAD900_8TA,
    disable: false,
  },
];

export const SelectIvnfPeerGroupOption = [
  {
    label: CstDef.IVNF_PEER_GROUP_SERVER_STR,
    value: CstDef.IVNF_PEER_GROUP_SERVER,
    disable: false,
  },
  {
    label: CstDef.IVNF_PEER_GROUP_CLIENT_STR,
    value: CstDef.IVNF_PEER_GROUP_CLIENT,
    disable: false,
  },
];

export const SelectIvnfRangeOption = [
  {
    label: CstDef.IVNF_RANGE_ALL_STR,
    value: CstDef.IVNF_RANGE_ALL,
    disable: false,
  },
  {
    label: CstDef.IVNF_RANGE_IOT_ONLY_STR,
    value: CstDef.IVNF_RANGE_IOT_ONLY,
    disable: false,
  },
  {
    label: CstDef.IVNF_RANGE_HOA_ONLY_STR,
    value: CstDef.IVNF_RANGE_HOA_ONLY,
    disable: false,
  },
];

export const SelectProtoChainOption = [
  {
    label: CstDef.PROTO_CT_INPUT_STR,
    value: CstDef.PROTO_CT_INPUT,
    disable: false,
  },
  {
    label: CstDef.PROTO_CT_OUTPUT_STR,
    value: CstDef.PROTO_CT_OUTPUT,
    disable: false,
  },
  {
    label: CstDef.PROTO_CT_FORWARD_STR,
    value: CstDef.PROTO_CT_FORWARD,
    disable: false,
  },
];

export const SelectProtoIntfOption = [
  {
    label: CstDef.PROTO_INTF_ANY_STR,
    value: CstDef.PROTO_INTF_ANY,
    disable: false,
  },
  {
    label: CstDef.PROTO_INTF_WAN_STR,
    value: CstDef.PROTO_INTF_WAN,
    disable: false,
  },
  {
    label: CstDef.PROTO_INTF_LAN_STR,
    value: CstDef.PROTO_INTF_LAN,
    disable: false,
  },
  {
    label: CstDef.PROTO_INTF_TUNNEL_STR,
    value: CstDef.PROTO_INTF_TUNNEL,
    disable: false,
  },
];

export const SelectProtoOption = [
  {
    label: CstDef.PROTO_ANY_STR,
    value: CstDef.PROTO_ANY,
    disable: false,
  },
  {
    label: CstDef.PROTO_ICMP_STR,
    value: CstDef.PROTO_ICMP,
    disable: false,
  },
  {
    label: CstDef.PROTO_TCP_STR,
    value: CstDef.PROTO_TCP,
    disable: false,
  },
  {
    label: CstDef.PROTO_UDP_STR,
    value: CstDef.PROTO_UDP,
  },
  {
    label: CstDef.PROTO_ESP_STR,
    value: CstDef.PROTO_ESP,
    disable: false,
  },
  {
    label: CstDef.PROTO_AH_STR,
    value: CstDef.PROTO_AH,
    disable: false,
  },
];

export const SelectProtoActionOption = [
  {
    label: CstDef.PROTO_AT_ACCEPT_STR,
    value: CstDef.PROTO_AT_ACCEPT,
    disable: false,
  },
  {
    label: CstDef.PROTO_AT_DROP_STR,
    value: CstDef.PROTO_AT_DROP,
    disable: false,
  },
];

export const SelectAdminPermOption = [
  {
    label: CstDef.ADMIN_PERM_ADMINISTRATOR_STR,
    value: CstDef.ADMIN_PERM_ADMINISTRATOR,
    disable: true,
  },
  {
    label: CstDef.ADMIN_PERM_SUPERUSER_STR,
    value: CstDef.ADMIN_PERM_SUPERUSER,
    disable: false,
  },
  {
    label: CstDef.ADMIN_PERM_GUEST_STR,
    value: CstDef.ADMIN_PERM_GUEST,
    disable: false,
  },
  {
    label: CstDef.ADMIN_PERM_USER_STR,
    value: CstDef.ADMIN_PERM_USER,
    disable: false,
  },
];

export const SelectHistoryAdminKeyOption = [
  {
    label: CstDef.ADMIN_HIS_KEY_ALL_STR,
    value: CstDef.ADMIN_HIS_KEY_ALL,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_KEY_ADMIN_STR,
    value: CstDef.ADMIN_HIS_KEY_ADMIN,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_KEY_ID_STR,
    value: CstDef.ADMIN_HIS_KEY_ID,
    disable: false,
  },
];

export const SelectHistoryAdminEvtOption = [
  {
    label: CstDef.ADMIN_HIS_EVT_ALL_STR,
    value: CstDef.ADMIN_HIS_EVT_ALL,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_EVT_ADD_STR,
    value: CstDef.ADMIN_HIS_EVT_ADD,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_EVT_MOD_STR,
    value: CstDef.ADMIN_HIS_EVT_MOD,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_EVT_DEL_STR,
    value: CstDef.ADMIN_HIS_EVT_DEL,
    disable: false,
  },
];

export const SelectHistoryAdminRowOption = [
  {
    label: CstDef.ADMIN_HIS_ROW_20_STR,
    value: CstDef.ADMIN_HIS_ROW_20,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_ROW_50_STR,
    value: CstDef.ADMIN_HIS_ROW_50,
    disable: false,
  },
  {
    label: CstDef.ADMIN_HIS_ROW_100_STR,
    value: CstDef.ADMIN_HIS_ROW_100,
    disable: false,
  },
];

export const SelectSnwTypeOption = [
  {
    label: CstDef.SNW_TYPE_IP_PREFIX_STR,
    value: CstDef.SNW_TYPE_IP_PREFIX,
    disable: false,
  },
  {
    label: CstDef.SNW_TYPE_IP_RANGE_STR,
    value: CstDef.SNW_TYPE_IP_RANGE,
    disable: true,
  },
  {
    label: CstDef.SNW_TYPE_IP_QUANTITY_STR,
    value: CstDef.SNW_TYPE_IP_QUANTITY,
    disable: true,
  },
  {
    label: CstDef.SNW_TYPE_FQDN_STR,
    value: CstDef.SNW_TYPE_FQDN,
    disable: true,
  },
];

export const SelectAllEnableTypeOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.MODE_ENABLE_STR,
    value: CstDef.MODE_ENABLE,
    disable: false,
  },
  {
    label: CstDef.MODE_DISABLE_STR,
    value: CstDef.MODE_DISABLE,
    disable: false,
  },
];

export const SelectAllSysTypeOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.STS_SYS_ON_STR,
    value: CstDef.STS_SYS_ON,
    disable: false,
  },
  {
    label: CstDef.STS_SYS_OFF_STR,
    value: CstDef.STS_SYS_OFF,
    disable: false,
  },
];

export const SelectAllAliveTypeOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.STS_ALIVE_UP_STR,
    value: CstDef.STS_ALIVE_UP,
    disable: false,
  },
  {
    label: CstDef.STS_ALIVE_DOWN_STR,
    value: CstDef.STS_ALIVE_DOWN,
    disable: false,
  },
];

export const SelectAllTnlStsOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.STS_TNL_UP_STR,
    value: CstDef.STS_TNL_UP,
    disable: false,
  },
  {
    label: CstDef.STS_TNL_DOWN_STR,
    value: CstDef.STS_TNL_DOWN,
    disable: false,
  },
];

export const SelectAllIotStsOption = [
  {
    label: CstDef.SEL_TOTAL_STR,
    value: CstDef.SEL_TOTAL,
    disable: false,
  },
  {
    label: CstDef.STS_IOT_MON_ALIVE_STR,
    value: CstDef.STS_IOT_MON_ALIVE,
    disable: false,
  },
  {
    label: CstDef.STS_IOT_MON_DEAD_STR,
    value: CstDef.STS_IOT_MON_DEAD,
    disable: false,
  },
  {
    label: 'NoMON',
    value: 3,
    disable: false,
  },
];

export const SelectAllIotMacFilterModeOption = [
  {
    label: CstDef.IOT_MAC_FILTER_MODE_STRICT_STR,
    value: CstDef.IOT_MAC_FILTER_MODE_STRICT,
    disable: false,
  },
  {
    label: CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE_STR,
    value: CstDef.IOT_MAC_FILTER_MODE_FLEXIBLE,
    disable: false,
  },
  {
    label: CstDef.IOT_MAC_FILTER_MODE_SPECIFIC_STR,
    value: CstDef.IOT_MAC_FILTER_MODE_SPECIFIC,
    disable: false,
  },
];

export const SelectRenameOption = [
  {
    label: CstDef.RENAME_OPTION_REPLACE_TEXT_STR,
    value: CstDef.RENAME_OPTION_REPLACE_TEXT,
    disable: false,
  },
  {
    label: CstDef.RENAME_OPTION_ADD_FRONT_STR,
    value: CstDef.RENAME_OPTION_ADD_FRONT,
    disable: false,
  },
  {
    label: CstDef.RENAME_OPTION_ADD_BACK_STR,
    value: CstDef.RENAME_OPTION_ADD_BACK,
    disable: false,
  },
  {
    label: CstDef.RENAME_OPTION_COMBINATION_STR,
    value: CstDef.RENAME_OPTION_COMBINATION,
    disable: false,
  },
  {
    label: CstDef.RENAME_OPTION_REGEXP_STR,
    value: CstDef.RENAME_OPTION_REGEXP,
    disable: false,
  }
]

export const SelectInputOption = [
  {
    label: CstDef.INPUT_DEFAULT_STR,
    value: CstDef.INPUT_DEFAULT,
    disable: false,
  },
  {
    label: CstDef.INPUT_FIXED_STR,
    value: CstDef.INPUT_FIXED,
    disable: false,
  },
  {
    label: CstDef.INPUT_RANGE_STR,
    value: CstDef.INPUT_RANGE,
    disable: false,
  },
  // {
  //   label: CstDef.INPUT_NETWORK_STR,
  //   value: CstDef.INPUT_NETWORK,
  //   disable: false,
  // },
]

