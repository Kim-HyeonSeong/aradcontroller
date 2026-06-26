import * as CstDef from './CstDef.js';

export const AllDeviceList = [
  {
    label: CstDef.DT_SGW_STR,
    value: CstDef.DT_SGW,
  },
  {
    label: CstDef.DT_ARA1000_48T_STR,
    value: CstDef.DT_ARA1000_48T,
  },
  {
    label: CstDef.DT_ARAD2000_48T_STR,
    value: CstDef.DT_ARAD2000_48T,
  },
  {
    label: CstDef.DT_AGENT_STR,
    value: CstDef.DT_AGENT,
  },
  {
    label: CstDef.DT_PGW_STR,
    value: CstDef.DT_PGW,
  },
  {
    label: CstDef.DT_ARAD100_3TC_STR,
    value: CstDef.DT_ARAD100_3TC,
  },
  {
    label: CstDef.DT_ARAD100_3T_STR,
    value: CstDef.DT_ARAD100_3T,
  },
  {
    label: CstDef.DT_ARAD200_5T_STR,
    value: CstDef.DT_ARAD200_5T,
  },
  {
    label: CstDef.DT_ARAD100_2T_STR,
    value: CstDef.DT_ARAD100_2T,
  },
  {
    label: CstDef.DT_ARAD900_8TA_STR,
    value: CstDef.DT_ARAD900_8TA,
  },
];

export const OldDeviceList = [
  {
    label: CstDef.DT_AGENT_STR,
    value: CstDef.DT_AGENT,
  },
  {
    label: CstDef.DT_PGW_STR,
    value: CstDef.DT_PGW,
  },
];

export const AllSysStsList = [
  {
    label: CstDef.STS_SYS_ON_STR,
    value: CstDef.STS_SYS_ON,
  },
  {
    label: CstDef.STS_SYS_OFF_STR,
    value: CstDef.STS_SYS_OFF,
  },
];

export const AllAliveStsList = [
  {
    label: CstDef.STS_ALIVE_UP_STR,
    value: CstDef.STS_ALIVE_UP,
  },
  {
    label: CstDef.STS_ALIVE_DOWN_STR,
    value: CstDef.STS_ALIVE_DOWN,
  },
];

export const AllNetOpModeList = [
  {
    label: CstDef.NETOP_MODE_BRIDGE_STR,
    value: CstDef.NETOP_MODE_BRIDGE,
  },
  {
    label: CstDef.NETOP_MODE_ROUTE_STR,
    value: CstDef.NETOP_MODE_ROUTE,
  },
  {
    label: CstDef.NETOP_MODE_ROUTE_STR,
    value: 0, // for PGW 목록
  },
];

export const AllIoTMonList = [
  {
    label: CstDef.STS_IOT_MON_STR,
    value: CstDef.STS_IOT_MON,
  },
  {
    label: CstDef.STS_IOT_NOMON_STR,
    value: CstDef.STS_IOT_NOMON,
  },
];

export const AllIoTMonStsList = [
  {
    label: CstDef.STS_IOT_MON_ALIVE_STR,
    value: CstDef.STS_IOT_MON_ALIVE,
  },
  {
    label: CstDef.STS_IOT_MON_DEAD_STR,
    value: CstDef.STS_IOT_MON_DEAD,
  },
];

export const AllVnTypeList = [
  {
    label: CstDef.VN_TYPE_DEFAULT_STR,
    value: CstDef.VN_TYPE_DEFAULT,
  },
  {
    label: CstDef.VN_TYPE_GLOBAL_STR,
    value: CstDef.VN_TYPE_GLOBAL,
  },
  {
    label: CstDef.VN_TYPE_INTER_STR,
    value: CstDef.VN_TYPE_INTER,
  },
];

export const AllNatUseList = [
  {
    label: CstDef.NAT_ENABLE_STR,
    value: CstDef.NAT_ENABLE,
  },
  {
    label: CstDef.NAT_DISABLE_STR,
    value: CstDef.NAT_DISABLE,
  },
];

export const AllProtoList = [
  {
    label: CstDef.PROTO_ANY_STR,
    value: CstDef.PROTO_ANY,
  },
  {
    label: CstDef.PROTO_ICMP_STR,
    value: CstDef.PROTO_ICMP,
  },
  {
    label: CstDef.PROTO_TCP_STR,
    value: CstDef.PROTO_TCP,
  },
  {
    label: CstDef.PROTO_UDP_STR,
    value: CstDef.PROTO_UDP,
  },
  {
    label: CstDef.PROTO_ESP_STR,
    value: CstDef.PROTO_ESP,
  },
  {
    label: CstDef.PROTO_AH_STR,
    value: CstDef.PROTO_AH,
  },
];

export const AllProtoChainList = [
  {
    label: CstDef.PROTO_CT_INPUT_STR,
    value: CstDef.PROTO_CT_INPUT,
  },
  {
    label: CstDef.PROTO_CT_OUTPUT_STR,
    value: CstDef.PROTO_CT_OUTPUT,
  },
  {
    label: CstDef.PROTO_CT_FORWARD_STR,
    value: CstDef.PROTO_CT_FORWARD,
  },
];

export const AllProtoIntfList = [
  {
    label: CstDef.PROTO_INTF_ANY_STR,
    value: CstDef.PROTO_INTF_ANY,
  },
  {
    label: CstDef.PROTO_INTF_WAN_STR,
    value: CstDef.PROTO_INTF_WAN,
  },
  {
    label: CstDef.PROTO_INTF_LAN_STR,
    value: CstDef.PROTO_INTF_LAN,
  },
  {
    label: CstDef.PROTO_INTF_TUNNEL_STR,
    value: CstDef.PROTO_INTF_TUNNEL,
  },
];

export const AllProtoActionList = [
  {
    label: CstDef.PROTO_AT_ACCEPT_STR,
    value: CstDef.PROTO_AT_ACCEPT,
  },
  {
    label: CstDef.PROTO_AT_DROP_STR,
    value: CstDef.PROTO_AT_DROP,
  },
];

export const AllTnlStsList = [
  {
    label: CstDef.TNL_STS_INIT_STR,
    value: CstDef.TNL_STS_INIT,
  },
  {
    label: CstDef.TNL_STS_TC_READY_STR,
    value: CstDef.TNL_STS_TC_READY,
  },
  {
    label: CstDef.TNL_STS_TC_INFO_SENT_STR,
    value: CstDef.TNL_STS_TC_INFO_SENT,
  },
  {
    label: CstDef.TNL_STS_TC_MSG_RECV_STR,
    value: CstDef.TNL_STS_TC_MSG_RECV,
  },
  {
    label: CstDef.TNL_STS_TC_OK_STR,
    value: CstDef.TNL_STS_TC_OK,
  },
  {
    label: CstDef.TNL_STS_OK_STR,
    value: CstDef.TNL_STS_OK,
  },
  {
    label: CstDef.TNL_STS_RE_CONN_CNT_3_STR,
    value: CstDef.TNL_STS_RE_CONN_CNT_3,
  },
  {
    label: CstDef.TNL_STS_RE_CONN_CNT_2_STR,
    value: CstDef.TNL_STS_RE_CONN_CNT_2,
  },
  {
    label: CstDef.TNL_STS_RE_CONN_CNT_1_STR,
    value: CstDef.TNL_STS_RE_CONN_CNT_1,
  },
  {
    label: CstDef.TNL_STS_RE_CONN_STR,
    value: CstDef.TNL_STS_RE_CONN,
  },
  {
    label: CstDef.TNL_STS_DISCONNECTED_STR,
    value: CstDef.TNL_STS_DISCONNECTED,
  },
  {
    label: CstDef.TNL_STS_RST_REQ_STR,
    value: CstDef.TNL_STS_RST_REQ,
  },
  {
    label: CstDef.TNL_STS_RST_SGW_DEL_SENT_STR,
    value: CstDef.TNL_STS_RST_SGW_DEL_SENT,
  },
  {
    label: CstDef.TNL_STS_RST_SGW_DEL_FAIL_STR,
    value: CstDef.TNL_STS_RST_SGW_DEL_FAIL,
  },
  {
    label: CstDef.TNL_STS_RST_SGW_DEL_OK_STR,
    value: CstDef.TNL_STS_RST_SGW_DEL_OK,
  },
  {
    label: CstDef.TNL_STS_RST_DVC_DEL_SENT_STR,
    value: CstDef.TNL_STS_RST_DVC_DEL_SENT,
  },
  {
    label: CstDef.TNL_STS_RST_DVC_DEL_FAIL_STR,
    value: CstDef.TNL_STS_RST_DVC_DEL_FAIL,
  },
  {
    label: CstDef.TNL_STS_RST_DVC_DEL_OK_STR,
    value: CstDef.TNL_STS_RST_DVC_DEL_OK,
  },
  {
    label: CstDef.TNL_STS_RST_TNL_ADD_REQ_SENT_STR,
    value: CstDef.TNL_STS_RST_TNL_ADD_REQ_SENT,
  },
  {
    label: CstDef.TNL_STS_RST_TNL_ADD_RES_FAIL_STR,
    value: CstDef.TNL_STS_RST_TNL_ADD_RES_FAIL,
  },
  {
    label: CstDef.TNL_STS_RST_TNL_ADD_RES_OK_STR,
    value: CstDef.TNL_STS_RST_TNL_ADD_RES_OK,
  },
  {
    label: CstDef.TNL_STS_TD_SGW_READY_STR,
    value: CstDef.TNL_STS_TD_SGW_READY,
  },
  {
    label: CstDef.TNL_STS_TD_SGW_OK_STR,
    value: CstDef.TNL_STS_TD_SGW_OK,
  },
  {
    label: CstDef.TNL_STS_TD_READY_STR,
    value: CstDef.TNL_STS_TD_READY,
  },
  {
    label: CstDef.TNL_STS_TD_SGW_DEL_SENT_STR,
    value: CstDef.TNL_STS_TD_SGW_DEL_SENT,
  },
  {
    label: CstDef.TNL_STS_TD_SGW_DEL_FAIL_STR,
    value: CstDef.TNL_STS_TD_SGW_DEL_FAIL,
  },
  {
    label: CstDef.TNL_STS_TD_SGW_DEL_OK_STR,
    value: CstDef.TNL_STS_TD_SGW_DEL_OK,
  },
  {
    label: CstDef.TNL_STS_TD_DVC_DEL_SENT_STR,
    value: CstDef.TNL_STS_TD_DVC_DEL_SENT,
  },
  {
    label: CstDef.TNL_STS_TD_DVC_DEL_FAIL_STR,
    value: CstDef.TNL_STS_TD_DVC_DEL_FAIL,
  },
  {
    label: CstDef.TNL_STS_TD_DVC_DEL_OK_STR,
    value: CstDef.TNL_STS_TD_DVC_DEL_OK,
  },
  {
    label: CstDef.TNL_STS_TD_FROM_DB_STR,
    value: CstDef.TNL_STS_TD_FROM_DB,
  },
  {
    label: CstDef.TNL_STS_TD_DONE_STR,
    value: CstDef.TNL_STS_TD_DONE,
  },
];

export const AllIvnfPeerGroupList = [
  {
    label: CstDef.IVNF_PEER_GROUP_SERVER_STR,
    value: CstDef.IVNF_PEER_GROUP_SERVER,
  },
  {
    label: CstDef.IVNF_PEER_GROUP_CLIENT_STR,
    value: CstDef.IVNF_PEER_GROUP_CLIENT,
  },
];

export const AllIvnfRangeList = [
  {
    label: CstDef.IVNF_RANGE_ALL_STR,
    value: CstDef.IVNF_RANGE_ALL,
  },
  {
    label: CstDef.IVNF_RANGE_IOT_ONLY_STR,
    value: CstDef.IVNF_RANGE_IOT_ONLY,
  },
  {
    label: CstDef.IVNF_RANGE_HOA_ONLY_STR,
    value: CstDef.IVNF_RANGE_HOA_ONLY,
  },
];

export const AllAdminTypeList = [
  {
    label: CstDef.ADMIN_TYPE_ADMIN_STR,
    value: CstDef.ADMIN_TYPE_ADMIN,
  },
  {
    label: CstDef.ADMIN_TYPE_NOADMIN_STR,
    value: CstDef.ADMIN_TYPE_NOADMIN,
  },
];

export const AllAdminPermList = [
  {
    label: CstDef.ADMIN_PERM_ADMINISTRATOR_STR,
    value: CstDef.ADMIN_PERM_ADMINISTRATOR,
  },
  {
    label: CstDef.ADMIN_PERM_SUPERUSER_STR,
    value: CstDef.ADMIN_PERM_SUPERUSER,
  },
  {
    label: CstDef.ADMIN_PERM_GUEST_STR,
    value: CstDef.ADMIN_PERM_GUEST,
  },
  {
    label: CstDef.ADMIN_PERM_USER_STR,
    value: CstDef.ADMIN_PERM_USER,
  },
];

export const AllHistoryAdminEvtList = [
  {
    label: CstDef.ADMIN_HIS_EVT_ADD_STR,
    value: CstDef.ADMIN_HIS_EVT_ADD,
  },
  {
    label: CstDef.ADMIN_HIS_EVT_MOD_STR,
    value: CstDef.ADMIN_HIS_EVT_MOD,
  },
  {
    label: CstDef.ADMIN_HIS_EVT_DEL_STR,
    value: CstDef.ADMIN_HIS_EVT_DEL,
  },
];

export const AllSnwTypeList = [
  {
    label: CstDef.SNW_TYPE_IP_PREFIX_STR,
    value: CstDef.SNW_TYPE_IP_PREFIX,
  },
  {
    label: CstDef.SNW_TYPE_IP_RANGE_STR,
    value: CstDef.SNW_TYPE_IP_RANGE,
  },
  {
    label: CstDef.SNW_TYPE_IP_QUANTITY_STR,
    value: CstDef.SNW_TYPE_IP_QUANTITY,
  },
  {
    label: CstDef.SNW_TYPE_FQDN_STR,
    value: CstDef.SNW_TYPE_FQDN,
  },
];

export const AllSnwIdeviceFwdList = [
  {
    label: CstDef.SNW_IDEVICE_FWD_USE_STR,
    value: CstDef.SNW_IDEVICE_FWD_USE,
  },
  {
    label: CstDef.SNW_IDEVICE_FWD_UNUSE_STR,
    value: CstDef.SNW_IDEVICE_FWD_UNUSE,
  },
];

export const AllSgwCfgIntfTypeList = [
  {
    label: CstDef.SGW_CFG_INTF_TYPE_L3_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_L3,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_L2_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_L2,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_TUNNEL_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_TUNNEL,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_LOOPBACK_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_LOOPBACK,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_VLAN_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_VLAN,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_AGGREGATE_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_AGGREGATE,
  },
  {
    label: CstDef.SGW_CFG_INTF_TYPE_MGMT_STR,
    value: CstDef.SGW_CFG_INTF_TYPE_MGMT,
  },
];

export const AllSgwCfgIntfSwitchModeList = [
  {
    label: CstDef.SGW_CFG_INTF_SWITCH_MODE_NONE_STR,
    value: CstDef.SGW_CFG_INTF_SWITCH_MODE_NONE,
  },
  {
    label: CstDef.SGW_CFG_INTF_SWITCH_MODE_ACCESS_STR,
    value: CstDef.SGW_CFG_INTF_SWITCH_MODE_ACCESS,
  },
  {
    label: CstDef.SGW_CFG_INTF_SWITCH_MODE_TRUNK_STR,
    value: CstDef.SGW_CFG_INTF_SWITCH_MODE_TRUNK,
  },
];

export const AllSgwCfgIntfEnableList = [
  {
    label: CstDef.SGW_CFG_INTF_DIABLE_STR,
    value: CstDef.SGW_CFG_INTF_DIABLE,
  },
  {
    label: CstDef.SGW_CFG_INTF_ENABLE_STR,
    value: CstDef.SGW_CFG_INTF_ENABLE,
  },
];

export const AllSgwCfgIntfDuplexList = [
  {
    label: CstDef.SGW_CFG_INTF_DUPLEX_HALF_STR,
    value: CstDef.SGW_CFG_INTF_DUPLEX_HALF,
  },
  {
    label: CstDef.SGW_CFG_INTF_DUPLEX_FULL_STR,
    value: CstDef.SGW_CFG_INTF_DUPLEX_FULL,
  },
];

export const AllSgwCfgIntfIPTypeList = [
  {
    label: CstDef.SGW_CFG_INTF_IP_TYPE_IPV4_STR,
    value: CstDef.SGW_CFG_INTF_IP_TYPE_IPV4,
  },
  {
    label: CstDef.SGW_CFG_INTF_IP_TYPE_IPV6_STR,
    value: CstDef.SGW_CFG_INTF_IP_TYPE_IPV6,
  },
];

export const AllSgwCfgIntfStatusList = [
  {
    label: CstDef.SGW_CFG_INTF_STS_DOWN_STR,
    value: CstDef.SGW_CFG_INTF_STS_DOWN,
  },
  {
    label: CstDef.SGW_CFG_INTF_STS_UP_STR,
    value: CstDef.SGW_CFG_INTF_STS_UP,
  },
];

export const AllSgwCfgBridgeProtocolList = [
  {
    label: CstDef.SGW_CFG_BRG_PROTO_IEEE_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_IEEE,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_IEEE_VLAN_BRG_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_IEEE_VLAN_BRG,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_RSTP_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_RSTP,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_RSTP_VALN_BRG_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_RSTP_VALN_BRG,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_RSTP_RING_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_RSTP_RING,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_RSTP_VLAN_BRG_RING_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_RSTP_VLAN_BRG_RING,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_MSTP_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_MSTP,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_MSTP_RING_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_MSTP_RING,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_RSTP_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_RSTP,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_RSTP_EDGE_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_RSTP_EDGE,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_MSTP_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_MSTP,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_MSTP_EDGE_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_PROVIDER_MSTP_EDGE,
  },
  {
    label: CstDef.SGW_CFG_BRG_PROTO_RPVSTP_STR,
    value: CstDef.SGW_CFG_BRG_PROTO_RPVSTP,
  },
];

export const AllBulkCategoryList = [
  {
    label: CstDef.BULK_CATEGORY_SGW_STR,
    value: CstDef.BULK_CATEGORY_SGW,
  },
  {
    label: CstDef.BULK_CATEGORY_VNG_STR,
    value: CstDef.BULK_CATEGORY_VNG,
  },
  {
    label: CstDef.BULK_CATEGORY_VN_STR,
    value: CstDef.BULK_CATEGORY_VN,
  },
  {
    label: CstDef.BULK_CATEGORY_POLG_STR,
    value: CstDef.BULK_CATEGORY_POLG,
  },
  {
    label: CstDef.BULK_CATEGORY_POL_STR,
    value: CstDef.BULK_CATEGORY_POL,
  },
  {
    label: CstDef.BULK_CATEGORY_PGW_STR,
    value: CstDef.BULK_CATEGORY_PGW,
  },
  {
    label: CstDef.BULK_CATEGORY_PGWG_STR,
    value: CstDef.BULK_CATEGORY_PGWG,
  },
  {
    label: CstDef.BULK_CATEGORY_IVNF_STR,
    value: CstDef.BULK_CATEGORY_IVNF,
  },
  {
    label: CstDef.BULK_CATEGORY_IVNFG_STR,
    value: CstDef.BULK_CATEGORY_IVNFG,
  },
  {
    label: CstDef.BULK_CATEGORY_SNWG_STR,
    value: CstDef.BULK_CATEGORY_SNWG,
  },
  {
    label: CstDef.BULK_CATEGORY_SNW_STR,
    value: CstDef.BULK_CATEGORY_SNW,
  },
  {
    label: CstDef.BULK_CATEGORY_ACC_WEB_STR,
    value: CstDef.BULK_CATEGORY_ACC_WEB,
  },
  {
    label: CstDef.BULK_CATEGORY_ACC_PGW_STR,
    value: CstDef.BULK_CATEGORY_ACC_PGW,
  },
  {
    label: CstDef.BULK_CATEGORY_IMG_PGW_STR,
    value: CstDef.BULK_CATEGORY_IMG_PGW,
  },
  {
    label: CstDef.BULK_CATEGORY_IPSEC_CRYPTO_STR,
    value: CstDef.BULK_CATEGORY_IPSEC_CRYPTO,
  },
  {
    label: CstDef.BULK_CATEGORY_IKE_CRYPTO_STR,
    value: CstDef.BULK_CATEGORY_IKE_CRYPTO,
  },
  {
    label: CstDef.BULK_CATEGORY_IKE_GATEWAY_STR,
    value: CstDef.BULK_CATEGORY_IKE_GATEWAY,
  },
  {
    label: CstDef.BULK_CATEGORY_IPSEC_VPNG_STR,
    value: CstDef.BULK_CATEGORY_IPSEC_VPNG,
  },
  {
    label: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY_STR,
    value: CstDef.BULK_CATEGORY_IPSEC_TUNNEL_POLICY,
  },
  {
    label: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER_STR,
    value: CstDef.BULK_CATEGORY_BACKUP_CONTROLLER,
  },
  {
    label: CstDef.BULK_CATEGORY_IOT_STR,
    value: CstDef.BULK_CATEGORY_IOT,
  },
  {
    label: CstDef.BULK_CATEGORY_DASHBOARD_STR,
    value: CstDef.BULK_CATEGORY_DASHBOARD,
  },
  {
    label: CstDef.BULK_CATEGORY_IPSEC_MODE_STR,
    value: CstDef.BULK_CATEGORY_IPSEC_MODE,
  },
  {
    label: CstDef.BULK_CATEGORY_AES_POLICY_STR,
    value: CstDef.BULK_CATEGORY_AES_POLICY,
  },
  {
    label: CstDef.BULK_CATEGORY_AES_PROFILE_STR,
    value: CstDef.BULK_CATEGORY_AES_PROFILE,
  },
  {
    label: CstDef.BULK_CATEGORY_SGW_CONF_INTF_STR,
    value: CstDef.BULK_CATEGORY_SGW_CONF_INTF,
  },
  {
    label: CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE_STR,
    value: CstDef.BULK_CATEGORY_SGW_CONF_BRIDGE,
  },
  {
    label: CstDef.BULK_CATEGORY_SGW_CONF_VLAN_STR,
    value: CstDef.BULK_CATEGORY_SGW_CONF_VLAN,
  },
  {
    label: CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE_STR,
    value: CstDef.BULK_CATEGORY_SGW_CONF_STATIC_ROUTE,
  },
  {
    label: CstDef.BULK_CATEGORY_SYSTEM_SETTING_STR,
    value: CstDef.BULK_CATEGORY_SYSTEM_SETTING,
  },
  {
    label: CstDef.BULK_CATEGORY_PGW_CONF_NETENV_STR,
    value: CstDef.BULK_CATEGORY_PGW_CONF_NETENV,
  },
  {
    label: CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT_STR,
    value: CstDef.BULK_CATEGORY_PGW_CONF_LOGINOPT,
  },
  {
    label: CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC_STR,
    value: CstDef.BULK_CATEGORY_PGW_CONF_ADDIFUNC,
  },
  {
    label: CstDef.BULK_CATEGORY_HISTORY_ADMIN_STR,
    value: CstDef.BULK_CATEGORY_HISTORY_ADMIN,
  },
  {
    label: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG_STR,
    value: CstDef.BULK_CATEGORY_HISTORY_UNAUTH_LOG,
  },
  {
    label: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_STR,
    value: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET,
  },
  {
    label: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE_STR,
    value: CstDef.BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE,
  },
  {
    label: CstDef.BULK_CATEGORY_NETWORKS_DHCP_STR,
    value: CstDef.BULK_CATEGORY_NETWORKS_DHCP,
  },
  {
    label: CstDef.BULK_CATEGORY_NETWORKS_VLAN_STR,
    value: CstDef.BULK_CATEGORY_NETWORKS_VLAN,
  },
];

export const AllBulkMethodList = [
  {
    label: CstDef.BULK_METHOD_POST_STR,
    value: CstDef.BULK_METHOD_POST,
  },
  {
    label: CstDef.BULK_METHOD_DELETE_STR,
    value: CstDef.BULK_METHOD_DELETE,
  },
  {
    label: CstDef.BULK_METHOD_GET_STR,
    value: CstDef.BULK_METHOD_GET,
  },
  {
    label: CstDef.BULK_METHOD_PUT_STR,
    value: CstDef.BULK_METHOD_PUT,
  },
];

export const AllBulkProcList = [
  {
    label: CstDef.BULK_PROC_DEFAULT_STR,
    value: CstDef.BULK_PROC_DEFAULT,
  },
  {
    label: CstDef.BULK_PROC_WAITING_STR,
    value: CstDef.BULK_PROC_WAITING,
  },
  {
    label: CstDef.BULK_PROC_SUCCESS_STR,
    value: CstDef.BULK_PROC_SUCCESS,
  },
  {
    label: CstDef.BULK_PROC_FAIL_STR,
    value: CstDef.BULK_PROC_FAIL,
  },
];

export const AllRegisteredList = [
  {
    label: CstDef.REGISTERED_STR,
    value: CstDef.REGISTERED,
  },
  {
    label: CstDef.UNREGISTERED_STR,
    value: CstDef.UNREGISTERED,
  },
  {
    label: CstDef.REGISTER_WILL_STR,
    value: CstDef.REGISTER_WILL,
  },
];
