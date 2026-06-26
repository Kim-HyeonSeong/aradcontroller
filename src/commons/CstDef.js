export const VERSION = '2.1.6.1';
export const SEL_TOTAL = 0;
export const SEL_TOTAL_STR = '전체';

// Remote SSH Port
export const REMOTE_SSH_PORT = 4122;

// Connection Limit
export const CONN_LIMIT = 16;

// Device Type
//// Main Type
const DT_MAIN_NONE = 0x0000; // old, ...
const DT_MAIN_SGW = 0x0200;
const DT_MAIN_PGW = 0x0300;
const DT_MAIN_AGENT = 0x0400; // CCTV, ...
//// Sub Type
////// SGW
const DT_SUB_SGW_OLD = 0x02;
const DT_SUB_ARA1000_48T = 0x01;
const DT_SUB_ARA2000_48T = 0x02;
////// PGW
const DT_SUB_PGW_OLD = 0x10;
const DT_SUB_ARAD200_5T = 0x11;
const DT_SUB_ARAD100_3T = 0x12;
const DT_SUB_ARAD100_3TC = 0x13;
const DT_SUB_ARAD100_2T = 0x14;
const DT_SUB_ARAD900_8TA = 0x15;
////// AGENT
const DT_SUB_AGENT_OLD = 0x20;
const DT_SUB_CCTV_DAHUA = 0x21;

export const DT_SGW = DT_MAIN_NONE | DT_SUB_SGW_OLD;
export const DT_ARA1000_48T = DT_MAIN_SGW | DT_SUB_ARA1000_48T;
export const DT_ARAD2000_48T = DT_MAIN_SGW | DT_SUB_ARA2000_48T;
export const DT_PGW = DT_MAIN_NONE | DT_SUB_PGW_OLD;
export const DT_ARAD200_5T = DT_MAIN_PGW | DT_SUB_ARAD200_5T;
export const DT_ARAD100_3T = DT_MAIN_PGW | DT_SUB_ARAD100_3T;
export const DT_ARAD100_3TC = DT_MAIN_PGW | DT_SUB_ARAD100_3TC;
export const DT_ARAD100_2T = DT_MAIN_PGW | DT_SUB_ARAD100_2T;
export const DT_ARAD900_8TA = DT_MAIN_PGW | DT_SUB_ARAD900_8TA;
export const DT_AGENT = DT_MAIN_NONE | DT_SUB_AGENT_OLD;
export const DT_CCTV_DAHUA = DT_MAIN_AGENT | DT_SUB_CCTV_DAHUA;
export const DT_SGW_STR = 'SGW';
export const DT_AGENT_STR = 'AGENT';
export const DT_PGW_STR = 'ARA100-5T';
export const DT_ARA1000_48T_STR = 'ARA1000-48T';
export const DT_ARAD2000_48T_STR = 'ARAD2000-48T';
export const DT_ARAD200_5T_STR = 'ARAD200-5T';
export const DT_ARAD100_3T_STR = 'ARAD100-3T';
export const DT_ARAD100_3TC_STR = 'ARAD100-3TC';
export const DT_ARAD100_2T_STR = 'ARAD100-2T';
export const DT_ARAD900_8TA_STR = 'ARAD900-8TA';
export const DT_CCTV_DAHUA_STR = 'CCTV-DAHUA';

// Net Operation Mode
export const NETOP_MODE_BRIDGE = 1;
export const NETOP_MODE_ROUTE = 2;
export const NETOP_MODE_BRIDGE_STR = 'Bridge';
export const NETOP_MODE_ROUTE_STR = 'Route';

// 활성 상태
export const MODE_ENABLE = 1;
export const MODE_DISABLE = 2;
export const MODE_ENABLE_STR = '활성';
export const MODE_DISABLE_STR = '비활성';

// 통신 상태
export const STS_SYS_ON = 1;
export const STS_SYS_OFF = 2;
export const STS_SYS_ON_STR = 'ON';
export const STS_SYS_OFF_STR = 'OFF';

// 서비스 상태
export const STS_ALIVE_UP = 1;
export const STS_ALIVE_DOWN = 2;
export const STS_ALIVE_UP_STR = 'UP';
export const STS_ALIVE_DOWN_STR = 'DOWN';

// 터널 상태
export const STS_TNL_UP = 1;
export const STS_TNL_DOWN = 2;
export const STS_TNL_UP_STR = 'UP';
export const STS_TNL_DOWN_STR = 'DOWN';

// IoT 디바이스 모니터링 상태
export const STS_IOT_MON = 1;
export const STS_IOT_NOMON = 2;
export const STS_IOT_MON_ALIVE = 1;
export const STS_IOT_MON_DEAD = 2;
export const STS_IOT_MON_STR = '사용';
export const STS_IOT_NOMON_STR = '미사용';
export const STS_IOT_MON_ALIVE_STR = 'ALIVE';
export const STS_IOT_MON_DEAD_STR = 'DEAD';

// NAT
export const NAT_ENABLE = 1;
export const NAT_DISABLE = 2;
export const NAT_ENABLE_STR = '사용';
export const NAT_DISABLE_STR = '미사용';

// Protocol
export const PROTO_SEL_ANY = 1;
export const PROTO_SEL_MANUAL = 2;
export const PROTO_SEL_ALL_STR = 'ANY';
export const PROTO_SEL_MANUAL_STR = 'MANUAL';

// Protocol Type(정책)
export const PROTO_ANY = 0;
export const PROTO_ICMP = 1;
export const PROTO_TCP = 6;
export const PROTO_UDP = 17;
export const PROTO_ESP = 50;
export const PROTO_AH = 51;
export const PROTO_ANY_STR = 'ANY';
export const PROTO_ICMP_STR = 'ICMP';
export const PROTO_TCP_STR = 'TCP';
export const PROTO_UDP_STR = 'UDP';
export const PROTO_ESP_STR = 'ESP';
export const PROTO_AH_STR = 'AH';

// Chain Type(정책)
export const PROTO_CT_INPUT = 0;
export const PROTO_CT_OUTPUT = 1;
export const PROTO_CT_FORWARD = 2;
export const PROTO_CT_INPUT_STR = 'INPUT';
export const PROTO_CT_OUTPUT_STR = 'OUTPUT';
export const PROTO_CT_FORWARD_STR = 'FORWARD';

// Interface(정책)
export const PROTO_INTF_ANY = 1;
export const PROTO_INTF_WAN = 2;
export const PROTO_INTF_LAN = 3;
export const PROTO_INTF_TUNNEL = 4;
export const PROTO_INTF_ANY_STR = 'ANY';
export const PROTO_INTF_WAN_STR = 'WAN';
export const PROTO_INTF_LAN_STR = 'LAN';
export const PROTO_INTF_TUNNEL_STR = 'TUNNEL';

// Action Type(정책)
export const PROTO_AT_ACCEPT = 0;
export const PROTO_AT_DROP = 1;
export const PROTO_AT_ACCEPT_STR = 'ACCEPT';
export const PROTO_AT_DROP_STR = 'DROP';

// Tunnel Status List
export const TNL_STS_INIT = 1;
export const TNL_STS_TC_READY = 2;
export const TNL_STS_TC_INFO_SENT = 3;
export const TNL_STS_TC_MSG_RECV = 4;
export const TNL_STS_TC_OK = 5;
export const TNL_STS_OK = 10;
export const TNL_STS_RE_CONN_CNT_3 = 11;
export const TNL_STS_RE_CONN_CNT_2 = 12;
export const TNL_STS_RE_CONN_CNT_1 = 13;
export const TNL_STS_RE_CONN = 14;
export const TNL_STS_DISCONNECTED = 15;
export const TNL_STS_RST_REQ = 100;
export const TNL_STS_RST_SGW_DEL_SENT = 110;
export const TNL_STS_RST_SGW_DEL_FAIL = 111;
export const TNL_STS_RST_SGW_DEL_OK = 112;
export const TNL_STS_RST_DVC_DEL_SENT = 120;
export const TNL_STS_RST_DVC_DEL_FAIL = 121;
export const TNL_STS_RST_DVC_DEL_OK = 122;
export const TNL_STS_RST_TNL_ADD_REQ_SENT = 130;
export const TNL_STS_RST_TNL_ADD_RES_FAIL = 131;
export const TNL_STS_RST_TNL_ADD_RES_OK = 132;
export const TNL_STS_TD_SGW_READY = 200;
export const TNL_STS_TD_SGW_OK = 202;
export const TNL_STS_TD_READY = 210;
export const TNL_STS_TD_SGW_DEL_SENT = 220;
export const TNL_STS_TD_SGW_DEL_FAIL = 221;
export const TNL_STS_TD_SGW_DEL_OK = 222;
export const TNL_STS_TD_DVC_DEL_SENT = 230;
export const TNL_STS_TD_DVC_DEL_FAIL = 231;
export const TNL_STS_TD_DVC_DEL_OK = 232;
export const TNL_STS_TD_FROM_DB = 240;
export const TNL_STS_TD_DONE = 255;
export const TNL_STS_INIT_STR = 'INIT';
export const TNL_STS_TC_READY_STR = 'TC_READY';
export const TNL_STS_TC_INFO_SENT_STR = 'TC_INFO_SENT';
export const TNL_STS_TC_MSG_RECV_STR = 'TC_MSG_RECV';
export const TNL_STS_TC_OK_STR = 'TC_OK';
export const TNL_STS_OK_STR = 'OK';
export const TNL_STS_RE_CONN_CNT_3_STR = 'RE_CONN_CNT_3';
export const TNL_STS_RE_CONN_CNT_2_STR = 'RE_CONN_CNT_2';
export const TNL_STS_RE_CONN_CNT_1_STR = 'RE_CONN_CNT_1';
export const TNL_STS_RE_CONN_STR = 'REC_CONN';
export const TNL_STS_DISCONNECTED_STR = 'DISCONNECTED';
export const TNL_STS_RST_REQ_STR = 'RST_REQ';
export const TNL_STS_RST_SGW_DEL_SENT_STR = 'RST_SGW_DEL_SENT';
export const TNL_STS_RST_SGW_DEL_FAIL_STR = 'RST_SGW_DEL_FAIL';
export const TNL_STS_RST_SGW_DEL_OK_STR = 'RST_SGW_DEL_OK';
export const TNL_STS_RST_DVC_DEL_SENT_STR = 'RST_DVC_DEL_SENT';
export const TNL_STS_RST_DVC_DEL_FAIL_STR = 'RST_DVC_DEL_FAIL';
export const TNL_STS_RST_DVC_DEL_OK_STR = 'RST_DVC_DEL_OK';
export const TNL_STS_RST_TNL_ADD_REQ_SENT_STR = 'RST_TNL_ADD_REQ_SENT';
export const TNL_STS_RST_TNL_ADD_RES_FAIL_STR = 'RST_TNL_ADD_RES_FAIL';
export const TNL_STS_RST_TNL_ADD_RES_OK_STR = 'RST_TNL_ADD_RES_OK';
export const TNL_STS_TD_SGW_READY_STR = 'TD_SGW_READY';
export const TNL_STS_TD_SGW_OK_STR = 'TD_SGW_OK';
export const TNL_STS_TD_READY_STR = 'TD_READY';
export const TNL_STS_TD_SGW_DEL_SENT_STR = 'TD_SGW_DEL_SENT';
export const TNL_STS_TD_SGW_DEL_FAIL_STR = 'TD_SGW_DEL_FAIL';
export const TNL_STS_TD_SGW_DEL_OK_STR = 'TD_SGW_DEL_OK';
export const TNL_STS_TD_DVC_DEL_SENT_STR = 'TD_DVC_DEL_SENT';
export const TNL_STS_TD_DVC_DEL_FAIL_STR = 'TD_DVC_DEL_FAIL';
export const TNL_STS_TD_DVC_DEL_OK_STR = 'TD_DVC_DEL_OK';
export const TNL_STS_TD_FROM_DB_STR = 'TD_FROM_DB';
export const TNL_STS_TD_DONE_STR = 'TD_DONE';

// VN 속성
export const VN_TYPE_DEFAULT = 1;
export const VN_TYPE_GLOBAL = 2;
export const VN_TYPE_INTER = 3;
export const VN_TYPE_DEFAULT_STR = 'Default';
export const VN_TYPE_GLOBAL_STR = 'Global Route';
export const VN_TYPE_INTER_STR = 'Inter Router';

// Inter-VNF Peer Group Type
export const IVNF_PEER_GROUP_SERVER = 1;
export const IVNF_PEER_GROUP_CLIENT = 2;
export const IVNF_PEER_GROUP_SERVER_STR = 'Server-Peer-Group';
export const IVNF_PEER_GROUP_CLIENT_STR = 'Client-Peer-Group';

// Inter-VNF Range Type
export const IVNF_RANGE_ALL = 1;
export const IVNF_RANGE_IOT_ONLY = 2;
export const IVNF_RANGE_HOA_ONLY = 3;
export const IVNF_RANGE_ALL_STR = 'ALL';
export const IVNF_RANGE_IOT_ONLY_STR = 'IoT_device_only';
export const IVNF_RANGE_HOA_ONLY_STR = 'HoA Only';

// 관리자 계정 타입
export const ADMIN_TYPE_ADMIN = 1;
export const ADMIN_TYPE_NOADMIN = 2;
export const ADMIN_TYPE_ADMIN_STR = '마스터계정';
export const ADMIN_TYPE_NOADMIN_STR = '일반계정';

// 관리자 계정 권한
export const ADMIN_PERM_ADMINISTRATOR = 1;
export const ADMIN_PERM_SUPERUSER = 2;
export const ADMIN_PERM_GUEST = 3;
export const ADMIN_PERM_USER = 4;
export const ADMIN_PERM_ADMINISTRATOR_STR = 'Administrator';
export const ADMIN_PERM_SUPERUSER_STR = 'Superuser';
export const ADMIN_PERM_GUEST_STR = 'Guest';
export const ADMIN_PERM_USER_STR = 'User';

// 계정 상태
export const ADMIN_ACCOUNT_STS_NORM = 1;
export const ADMIN_ACCOUNT_STS_LOCK = 2;
export const ADMIN_ACCOUNT_STS_EXPIRED = 3;
export const ADMIN_ACCOUNT_STS_NORM_STR = '정상';
export const ADMIN_ACCOUNT_STS_LOCK_STR = '장기미사용 잠금';
export const ADMIN_ACCOUNT_STS_EXPIRED_STR = '만료';

// 관리자 이력 Key
export const ADMIN_HIS_KEY_ALL = 0;
export const ADMIN_HIS_KEY_ADMIN = 1;
export const ADMIN_HIS_KEY_ID = 2;
export const ADMIN_HIS_KEY_ALL_STR = '전체';
export const ADMIN_HIS_KEY_ADMIN_STR = '관리자';
export const ADMIN_HIS_KEY_ID_STR = 'ID';

// 관리자 이력 Evnet
export const ADMIN_HIS_EVT_ALL = 0;
export const ADMIN_HIS_EVT_ADD = 1;
export const ADMIN_HIS_EVT_MOD = 2;
export const ADMIN_HIS_EVT_DEL = 3;
export const ADMIN_HIS_EVT_ALL_STR = '전체';
export const ADMIN_HIS_EVT_ADD_STR = '추가';
export const ADMIN_HIS_EVT_MOD_STR = '수정';
export const ADMIN_HIS_EVT_DEL_STR = '삭제';

// 관리자 이력 목록 개수
export const ADMIN_HIS_ROW_20 = 20;
export const ADMIN_HIS_ROW_50 = 50;
export const ADMIN_HIS_ROW_100 = 100;
export const ADMIN_HIS_ROW_20_STR = '20';
export const ADMIN_HIS_ROW_50_STR = '50';
export const ADMIN_HIS_ROW_100_STR = '100';

// IPSEC Mode
export const SECURITY_MODE_SPN = 0;
export const SECURITY_MODE_AES = 1;
export const SECURITY_MODE_IPSEC = 2;
export const SECURITY_MODE_IPSEC_IKE = 3;
export const SECURITY_MODE_SPN_STR = 'AES';
export const SECURITY_MODE_AES_STR = 'AES(fftun)';
export const SECURITY_MODE_IPSEC_STR = 'IPSEC';
export const SECURITY_MODE_IPSEC_IKE_STR = 'IPSEC-with-IKE';

// SNW Type
export const SNW_TYPE_IP_PREFIX = 1;
export const SNW_TYPE_IP_RANGE = 2;
export const SNW_TYPE_IP_QUANTITY = 3;
export const SNW_TYPE_FQDN = 4;
export const SNW_TYPE_IP_PREFIX_STR = 'IP/Prefix';
export const SNW_TYPE_IP_RANGE_STR = 'IP Range';
export const SNW_TYPE_IP_QUANTITY_STR = 'IP Quantity';
export const SNW_TYPE_FQDN_STR = 'FQDN';

// SNW Idevice Fwd
export const SNW_IDEVICE_FWD_USE = 1;
export const SNW_IDEVICE_FWD_UNUSE = 2;
export const SNW_IDEVICE_FWD_USE_STR = '사용';
export const SNW_IDEVICE_FWD_UNUSE_STR = '미사용';

// SGW Configure
// SGW Configure: Command
export const SGW_CFG_CMD_ADD = 1;
export const SGW_CFG_CMD_DEL = 0;

// SGW Configure: Interface Type(for get)
export const SGW_CFG_GET_INTF_TYPE_ALL = 0;
export const SGW_CFG_GET_INTF_TYPE_PHYSICAL = 1;
export const SGW_CFG_GET_INTF_TYPE_TUNNEL = 2;
export const SGW_CFG_GET_INTF_TYPE_VLAN = 3;
export const SGW_CFG_GET_INTF_TYPE_AGGREGATE = 4;
export const SGW_CFG_GET_INTF_TYPE_ALL_STR = 'ALL';
export const SGW_CFG_GET_INTF_TYPE_PHYSICAL_STR = 'PHYSICAL';
export const SGW_CFG_GET_INTF_TYPE_TUNNEL_STR = 'TUNNEL';
export const SGW_CFG_GET_INTF_TYPE_VLAN_STR = 'VLAN';
export const SGW_CFG_GET_INTF_TYPE_AGGREGATE_STR = 'AGGREGATE';

// SGW Configure: Interface Type
export const SGW_CFG_INTF_TYPE_L3 = 0;
export const SGW_CFG_INTF_TYPE_L2 = 1;
export const SGW_CFG_INTF_TYPE_TUNNEL = 2;
export const SGW_CFG_INTF_TYPE_LOOPBACK = 3;
export const SGW_CFG_INTF_TYPE_VLAN = 4;
export const SGW_CFG_INTF_TYPE_AGGREGATE = 5;
export const SGW_CFG_INTF_TYPE_MGMT = 6;
export const SGW_CFG_INTF_TYPE_L3_STR = 'L3';
export const SGW_CFG_INTF_TYPE_L2_STR = 'L2';
export const SGW_CFG_INTF_TYPE_TUNNEL_STR = 'TUNNEL';
export const SGW_CFG_INTF_TYPE_LOOPBACK_STR = 'LOOPBACK';
export const SGW_CFG_INTF_TYPE_VLAN_STR = 'VLAN';
export const SGW_CFG_INTF_TYPE_AGGREGATE_STR = 'AGGREGATE';
export const SGW_CFG_INTF_TYPE_MGMT_STR = 'MGMT';

// SGW Configure: Interface Switch Mode
export const SGW_CFG_INTF_SWITCH_MODE_NONE = 0;
export const SGW_CFG_INTF_SWITCH_MODE_ACCESS = 1;
export const SGW_CFG_INTF_SWITCH_MODE_TRUNK = 2;
export const SGW_CFG_INTF_SWITCH_MODE_NONE_STR = 'none';
export const SGW_CFG_INTF_SWITCH_MODE_ACCESS_STR = 'access';
export const SGW_CFG_INTF_SWITCH_MODE_TRUNK_STR = 'trunk';

// SGW Configure: Interface Enable
export const SGW_CFG_INTF_DIABLE = 0;
export const SGW_CFG_INTF_ENABLE = 1;
export const SGW_CFG_INTF_DIABLE_STR = 'disable';
export const SGW_CFG_INTF_ENABLE_STR = 'enable';

// SGW Configure: Interface Duplex
export const SGW_CFG_INTF_DUPLEX_HALF = 0;
export const SGW_CFG_INTF_DUPLEX_FULL = 1;
export const SGW_CFG_INTF_DUPLEX_HALF_STR = 'half';
export const SGW_CFG_INTF_DUPLEX_FULL_STR = 'full';

// SGW Configure: IP Type
export const SGW_CFG_INTF_IP_TYPE_IPV4 = 4;
export const SGW_CFG_INTF_IP_TYPE_IPV6 = 6;
export const SGW_CFG_INTF_IP_TYPE_IPV4_STR = 'IPv4';
export const SGW_CFG_INTF_IP_TYPE_IPV6_STR = 'IPv6';

// SGW Configure: Interface Status
export const SGW_CFG_INTF_STS_DOWN = 0;
export const SGW_CFG_INTF_STS_UP = 1;
export const SGW_CFG_INTF_STS_DOWN_STR = 'DOWN';
export const SGW_CFG_INTF_STS_UP_STR = 'UP';

// SGW Configure: Bridge Protocol
export const SGW_CFG_BRG_PROTO_IEEE = 1;
export const SGW_CFG_BRG_PROTO_IEEE_VLAN_BRG = 2;
export const SGW_CFG_BRG_PROTO_RSTP = 3;
export const SGW_CFG_BRG_PROTO_RSTP_VALN_BRG = 4;
export const SGW_CFG_BRG_PROTO_RSTP_RING = 5;
export const SGW_CFG_BRG_PROTO_RSTP_VLAN_BRG_RING = 6;
export const SGW_CFG_BRG_PROTO_MSTP = 7;
export const SGW_CFG_BRG_PROTO_MSTP_RING = 8;
export const SGW_CFG_BRG_PROTO_PROVIDER_RSTP = 9;
export const SGW_CFG_BRG_PROTO_PROVIDER_RSTP_EDGE = 10;
export const SGW_CFG_BRG_PROTO_PROVIDER_MSTP = 11;
export const SGW_CFG_BRG_PROTO_PROVIDER_MSTP_EDGE = 12;
export const SGW_CFG_BRG_PROTO_RPVSTP = 13;
export const SGW_CFG_BRG_PROTO_IEEE_STR = 'ieee';
export const SGW_CFG_BRG_PROTO_IEEE_VLAN_BRG_STR = 'ieee vlan-bridge';
export const SGW_CFG_BRG_PROTO_RSTP_STR = 'rstp';
export const SGW_CFG_BRG_PROTO_RSTP_VALN_BRG_STR = 'rstp vlan-bridge';
export const SGW_CFG_BRG_PROTO_RSTP_RING_STR = 'rstp ring';
export const SGW_CFG_BRG_PROTO_RSTP_VLAN_BRG_RING_STR = 'rstp vlan-bridge ring';
export const SGW_CFG_BRG_PROTO_MSTP_STR = 'mstp';
export const SGW_CFG_BRG_PROTO_MSTP_RING_STR = 'mstp ring';
export const SGW_CFG_BRG_PROTO_PROVIDER_RSTP_STR = 'provider-rstp';
export const SGW_CFG_BRG_PROTO_PROVIDER_RSTP_EDGE_STR = 'provider-rstp edge';
export const SGW_CFG_BRG_PROTO_PROVIDER_MSTP_STR = 'provider-mstp';
export const SGW_CFG_BRG_PROTO_PROVIDER_MSTP_EDGE_STR = 'provider-mstp edge';
export const SGW_CFG_BRG_PROTO_RPVSTP_STR = 'rpvst+';

// MAC Filter : Mode
export const IOT_MAC_FILTER_MODE_STRICT = 1;
export const IOT_MAC_FILTER_MODE_FLEXIBLE = 2;
export const IOT_MAC_FILTER_MODE_SPECIFIC = 3;
export const IOT_MAC_FILTER_MODE_STRICT_STR = 'STRICT';
export const IOT_MAC_FILTER_MODE_FLEXIBLE_STR = 'FLEXIBLE';
export const IOT_MAC_FILTER_MODE_SPECIFIC_STR = 'SPECIFIC';

export const MAC_FILTER_PERMIT = 1;
export const MAC_FILTER_DROP = 2;
export const MAC_FILTER_NOT_OPTION = 3;

// RENAME OPTION
export const RENAME_OPTION_REPLACE_TEXT = 1;
export const RENAME_OPTION_ADD_FRONT = 2;
export const RENAME_OPTION_ADD_BACK = 3;
export const RENAME_OPTION_COMBINATION = 4;
export const RENAME_OPTION_REGEXP = 5;
export const RENAME_OPTION_REPLACE_TEXT_STR = 'Replace Text';
export const RENAME_OPTION_ADD_FRONT_STR = 'Add at the Front';
export const RENAME_OPTION_ADD_BACK_STR = 'Add at the Back';
export const RENAME_OPTION_COMBINATION_STR = 'Combination';
export const RENAME_OPTION_REGEXP_STR = 'REGEXP';

// Bulk Setup: Category
const BASE_SGW_CONF = 40;
const BASE_PGW_CONF = 50;
const BASE_SECURITY_MODE = 60;
const BASE_REPORT = 70;
const BASE_NETWORKS = 80;

// Bulk Setup: Category
export const BULK_CATEGORY_SGW = 1;
export const BULK_CATEGORY_VNG = 2;
export const BULK_CATEGORY_VN = 3;
export const BULK_CATEGORY_POLG = 4;
export const BULK_CATEGORY_POL = 5;
export const BULK_CATEGORY_PGW = 6;
export const BULK_CATEGORY_PGWG = 7;
export const BULK_CATEGORY_IVNF = 8;
export const BULK_CATEGORY_IVNFG = 9;
export const BULK_CATEGORY_SNWG = 10;
export const BULK_CATEGORY_SNW = 11;
export const BULK_CATEGORY_ACC_WEB = 12;
export const BULK_CATEGORY_ACC_PGW = 13;
export const BULK_CATEGORY_IMG_PGW = 14;
export const BULK_CATEGORY_BACKUP_CONTROLLER = 15;
export const BULK_CATEGORY_IOT = 16;
export const BULK_CATEGORY_DASHBOARD = 17;
export const BULK_CATEGORY_SYSTEM_SETTING = 18;
export const BULK_CATEGORY_HISTORY_ADMIN = 19;
export const BULK_CATEGORY_HISTORY_UNAUTH_LOG = 20;
export const BULK_CATEGORY_MAC_FILTER = 21;
//// from BASE_SGW_CONF(40) ~
export const BULK_CATEGORY_SGW_CONF_INTF = BASE_SGW_CONF + 0;
export const BULK_CATEGORY_SGW_CONF_BRIDGE = BASE_SGW_CONF + 1;
export const BULK_CATEGORY_SGW_CONF_VLAN = BASE_SGW_CONF + 2;
export const BULK_CATEGORY_SGW_CONF_STATIC_ROUTE = BASE_SGW_CONF + 3;
//// from BASE_PGW_CONF(50) ~
export const BULK_CATEGORY_PGW_CONF_NETENV = BASE_PGW_CONF + 0;
export const BULK_CATEGORY_PGW_CONF_LOGINOPT = BASE_PGW_CONF + 1;
export const BULK_CATEGORY_PGW_CONF_ADDIFUNC = BASE_PGW_CONF + 2;
//// from BASE_SECURITY_MODE(60) ~
export const BULK_CATEGORY_IPSEC_MODE = BASE_SECURITY_MODE + 0;
export const BULK_CATEGORY_IPSEC_CRYPTO = BASE_SECURITY_MODE + 1;
export const BULK_CATEGORY_IKE_CRYPTO = BASE_SECURITY_MODE + 2;
export const BULK_CATEGORY_IKE_GATEWAY = BASE_SECURITY_MODE + 3;
export const BULK_CATEGORY_IPSEC_VPNG = BASE_SECURITY_MODE + 4;
export const BULK_CATEGORY_IPSEC_TUNNEL_POLICY = BASE_SECURITY_MODE + 5;
export const BULK_CATEGORY_AES_POLICY = BASE_SECURITY_MODE + 6;
export const BULK_CATEGORY_AES_PROFILE = BASE_SECURITY_MODE + 7;
//// from BASE_REPORT(70) ~
export const BULK_CATEGORY_REPORT_PGW = BASE_REPORT + 0;
export const BULK_CATEGORY_REPORT_IOT = BASE_REPORT + 1;
export const BULK_CATEGORY_REPORT_UNAUTH_LOG = BASE_REPORT + 2;
export const BULK_CATEGORY_REPORT_SGW = BASE_REPORT + 3;
//// from BASE_NETWORKS(80) ~
export const BULK_CATEGORY_NETWORKS_ETHERNET = BASE_NETWORKS + 0;
export const BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE = BASE_NETWORKS + 1;
export const BULK_CATEGORY_NETWORKS_DHCP = BASE_NETWORKS + 2;
export const BULK_CATEGORY_NETWORKS_VLAN = BASE_NETWORKS + 3;
//// Category str
export const BULK_CATEGORY_SGW_STR = 'SGW';
export const BULK_CATEGORY_VNG_STR = '가상네트워크 그룹';
export const BULK_CATEGORY_VN_STR = '가상네트워크';
export const BULK_CATEGORY_POLG_STR = '정책 그룹';
export const BULK_CATEGORY_POL_STR = '정책';
export const BULK_CATEGORY_PGW_STR = 'PGW';
export const BULK_CATEGORY_PGWG_STR = 'PGW 그룹';
export const BULK_CATEGORY_IVNF_STR = 'Inter-VNF';
export const BULK_CATEGORY_IVNFG_STR = 'Inter-VNF PEER 그룹';
export const BULK_CATEGORY_SNWG_STR = '서비스 네트워크 그룹';
export const BULK_CATEGORY_SNW_STR = '서비스 네트워크';
export const BULK_CATEGORY_ACC_WEB_STR = 'WEB 계정';
export const BULK_CATEGORY_ACC_PGW_STR = 'PGW 인증 계정';
export const BULK_CATEGORY_IMG_PGW_STR = 'PGW 펌웨어';
export const BULK_CATEGORY_BACKUP_CONTROLLER_STR = 'Controller Backup';
export const BULK_CATEGORY_IOT_STR = 'IoT Device';
export const BULK_CATEGORY_DASHBOARD_STR = 'DASHBOARD';
export const BULK_CATEGORY_SYSTEM_SETTING_STR = '시스템 설정';
export const BULK_CATEGORY_HISTORY_ADMIN_STR = '관리자 작업 이력';
export const BULK_CATEGORY_HISTORY_UNAUTH_LOG_STR = '비인가 로그';
export const BULK_CATEGORY_MAC_FILTER_STR = 'MAC Filter';
export const BULK_CATEGORY_SGW_CONF_INTF_STR = 'SGW Conf Interface';
export const BULK_CATEGORY_SGW_CONF_BRIDGE_STR = 'SGW Conf Bridge';
export const BULK_CATEGORY_SGW_CONF_VLAN_STR = 'SGW Conf Vlan';
export const BULK_CATEGORY_SGW_CONF_STATIC_ROUTE_STR = 'SGW Conf Static Route';
export const BULK_CATEGORY_PGW_CONF_NETENV_STR = 'PGW Net Env';
export const BULK_CATEGORY_PGW_CONF_LOGINOPT_STR = 'PGW Login Opt';
export const BULK_CATEGORY_PGW_CONF_ADDIFUNC_STR = 'PGW Addi Func';
export const BULK_CATEGORY_IPSEC_MODE_STR = 'IPsec Mode';
export const BULK_CATEGORY_IPSEC_CRYPTO_STR = 'IPsec Crypto';
export const BULK_CATEGORY_IKE_CRYPTO_STR = 'IKE Crypto';
export const BULK_CATEGORY_IKE_GATEWAY_STR = 'IKE Gateway';
export const BULK_CATEGORY_IPSEC_VPNG_STR = 'IPsec VPN 그룹';
export const BULK_CATEGORY_IPSEC_TUNNEL_POLICY_STR = 'IPsec Tunnel Policy';
export const BULK_CATEGORY_AES_POLICY_STR = 'AES Policy';
export const BULK_CATEGORY_AES_PROFILE_STR = 'AES Profile';
export const BULK_CATEGORY_REPORT_PGW_STR = 'Report PGW';
export const BULK_CATEGORY_REPORT_IOT_STR = 'Report IOT';
export const BULK_CATEGORY_REPORT_UNAUTH_LOG_STR = 'Report 비인가 로그';
export const BULK_CATEGORY_REPORT_SGW_STR = 'Report SGW';
export const BULK_CATEGORY_NETWORKS_ETHERNET_STR = 'Networks Eth';
export const BULK_CATEGORY_NETWORKS_ETHERNET_PROFILE_STR =
  'Networks Eth Profile';
export const BULK_CATEGORY_NETWORKS_DHCP_STR = 'Server DHCP';
export const BULK_CATEGORY_NETWORKS_VLAN_STR = 'Server VLAN';

// Bulk Setup: Method
export const BULK_METHOD_POST = 1;
export const BULK_METHOD_DELETE = 2;
export const BULK_METHOD_GET = 3;
export const BULK_METHOD_PUT = 4;
export const BULK_METHOD_POST_STR = 'POST';
export const BULK_METHOD_DELETE_STR = 'DELETE';
export const BULK_METHOD_GET_STR = 'GET';
export const BULK_METHOD_PUT_STR = 'PUT';

// Bulk Setup: Action
// POST/DELETE/GET/PUT
export const NEW_BULK_ACTION = 101; // post/delete/get/put
export const NEW_BULK_ACTION_COPY = 102; // post
export const NEW_BULK_ACTION_WRITE = 103; // post
export const NEW_BULK_ACTION_LOOKUP_REG = 104; // post
export const NEW_BULK_ACTION_UPLOAD = 105; // post

export const NEW_BULK_ACTION_IMPORT_DELETE = 201; // delete

export const NEW_BULK_ACTION_DOWNLOAD = 301; // get
export const NEW_BULK_ACTION_NEW = 302;
export const NEW_BULK_ACTION_DEF = 303;
export const NEW_BULK_ACTION_MAP_SGW = 304;
export const NEW_BULK_ACTION_EXIST_ID = 305;
export const NEW_BULK_ACTION_EXIST_DVC = 306;
export const NEW_BULK_ACTION_ONE = 307;
export const NEW_BULK_ACTION_ONE_NAME = 308;
export const NEW_BULK_ACTION_TEMPLATE = 309;
export const NEW_BULK_ACTION_TEMPLATE_BULK = 310;
export const NEW_BULK_ACTION_MAP_ITEM = 313; // post/get/put
export const NEW_BULK_ACTION_UNMAP_ITEM = 314; // get/put
export const NEW_BULK_ACTION_MAP_DVC = 315; // post/get/put
export const NEW_BULK_ACTION_UNMAP_DVC = 316; // get/put
export const NEW_BULK_ACTION_VERIFY_PWD = 317;
export const NEW_BULK_ACTION_INTF = 318;
export const NEW_BULK_ACTION_EXPORT = 319;
export const NEW_BULK_ACTION_FILTER = 320; //get/put
export const NEW_BULK_ACTION_EXIST_NAME = 321;
export const NEW_BULK_ACTION_EXIST_IP = 322;
export const NEW_BULK_ACTION_FEATURE_STS = 323;
export const NEW_BULK_ACTION_SITE_NAME = 324;
export const NEW_BULK_ACTION_BSM_CONFIG = 325; //get/put
export const NEW_BULK_ACTION_BSM_STATUS = 326; //get
export const NEW_BULK_ACTION_MAC_FILTER_STATUS = 327; //get/delete
export const NEW_BULK_ACTION_MAC_FILTER_CONFIG = 328; //get/put
export const NEW_BULK_ACTION_MAP_VN = 329;
export const NEW_BULK_ACTION_MAP_SNWG = 330;
export const NEW_BULK_ACTION_UNMAP_VN = 331;
export const NEW_BULK_ACTION_UNMAP_SNWG = 332;
export const NEW_BULK_ACTION_LOCATION_TAG = 333;
export const NEW_BULK_ACTION_SYS_PROTOCOL = 334;
export const NEW_BULK_ACTION_SYS_AVAILABLE_PROTO = 335;
export const NEW_BULK_ACTION_ADDRESSING_RULE = 336;
export const NEW_BULK_ACTION_UNMAP_ALL_VN = 337;
export const NEW_BULK_ACTION_UNMAP_ALL_DVC = 338;
export const NEW_BULK_ACTION_UNMAP_ALL_POL = 339;
export const NEW_BULK_ACTION_UNMAP_ALL_SNW = 340;
export const NEW_BULK_ACTION_UNMAP_ALL_SNWG = 341;

export const NEW_BULK_ACTION_ENABLE = 401; // put
export const NEW_BULK_ACTION_REBOOT = 402; // put
export const NEW_BULK_ACTION_NETOPER = 403; // put
export const NEW_BULK_ACTION_LOGIN = 404; // put
export const NEW_BULK_ACTION_AUTO_START = 405; // put
export const NEW_BULK_ACTION_PRIO = 406; // put
export const NEW_BULK_ACTION_IMPORT = 407; // put
export const NEW_BULK_ACTION_LOCK = 408; // put
export const NEW_BULK_ACTION_REPLACE = 409; // put
export const NEW_BULK_ACTION_HOA = 410; // put
export const NEW_BULK_ACTION_BUA = 411; // put
export const NEW_BULK_ACTION_RESTORE = 412; // put
export const NEW_BULK_ACTION_INITIAL = 413; // put
export const NEW_BULK_ACTION_BSM_UNLOCK = 414; //put
export const NEW_BULK_ACTION_RENAME = 415; // put
export const NEW_BULK_ACTION_MOVE = 416; //put
export const NEW_BULK_ACTION_ROUTE = 417; //put
export const NEW_BULK_ACTION_UNMAP_ITEM_ALL = 418; // put
export const NEW_BULK_ACTION_UNMAP_VN_ALL = 419; // put
export const NEW_BULK_ACTION_UNMAP_DVC_ALL = 420; // put
export const NEW_BULK_ACTION_LOCATION_DETERMINED_RESET = 421; // put

// Bulk Setup: Fail Action
export const BULK_FAIL_STOP = 1;
export const BULK_FAIL_CONTINUE = 2;

// Bulk Setup: Rollback
export const BULK_ROLLBACK_ADD = 1;
export const BULK_ROLLBACK_SKIP = 2;

// Bulk Setup: Process
export const BULK_PROC_DEFAULT = 0;
export const BULK_PROC_WAITING = 1;
export const BULK_PROC_SUCCESS = 2;
export const BULK_PROC_FAIL = 3;
export const BULK_PROC_DEFAULT_STR = '';
export const BULK_PROC_WAITING_STR = '대기중';
export const BULK_PROC_SUCCESS_STR = '성공';
export const BULK_PROC_FAIL_STR = '실패';

export const REGISTERED = 1;
export const UNREGISTERED = 2;
export const REGISTER_WILL = 99;
export const REGISTERED_STR = 'YES';
export const UNREGISTERED_STR = 'NO';
export const REGISTER_WILL_STR = 'YES(To-Be)';

// INPUT TYPE
export const INPUT_DEFAULT = 0;
export const INPUT_FIXED = 1;
export const INPUT_RANGE = 2;
export const INPUT_NETWORK = 3;
export const INPUT_DEFAULT_STR = '-';
export const INPUT_FIXED_STR = 'Fixed';
export const INPUT_RANGE_STR = 'Range';
export const INPUT_NETWORK_STR = 'Network';
