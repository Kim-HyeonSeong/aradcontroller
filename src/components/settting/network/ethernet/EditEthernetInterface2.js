import { Box, Button, Card, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, FormControlLabel, MenuItem, Modal, Radio, RadioGroup, styled, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography } from '@mui/material';
import MuiAccordion from '@mui/material/Accordion';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import React, { useEffect, useMemo, useState } from 'react';
import { checkRulePortType, } from '../../../../commons/InputRules';
import * as CstDef from '../../../../commons/CstDef.js';
import * as CvtNtwsEthCmd from '../../../bulk_cmd/convert/networks/ConvertNetworksEthernetCmd.js';
import * as CvtNtwsEthProfileCmd from '../../../bulk_cmd/convert/networks/ConvertNetworksEthernetProfileCmd.js';
import SesstionError from '../../../cards/SesstionError.js';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList.js';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';

const actionOptions = [
    { value: 1, label: 'ACCEPT' },
    { value: 2, label: 'DROP' },
    { value: 3, label: 'REJECT' },
    { value: 4, label: 'RETURN' },
];

const protocolOptions = [
    { value: 1, label: 'TCP' },
    { value: 2, label: 'UDP' },
    { value: 3, label: 'ICMP' },
    { value: 4, label: 'ANY' },
];

const Accordion = styled((props) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
    ))(({ theme }) => ({
    //border: `1px solid ${theme.palette.divider}`,
    '&:not(:last-child)': {
        borderBottom: 0,
    },
    '&::before': {
        display: 'none',
    },
}));
  
const AccordionSummary = styled((props) => (
    <MuiAccordionSummary
        expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: '1rem', color:'white', transform: 'rotate(90deg)' }} />}
        {...props}
    />
    ))(({ theme }) => ({
        color:'white',
        backgroundColor: '#171C61',
        minHeight: '40px',
        borderTopLeftRadius: '5px',
        borderTopRightRadius: '5px',
        flexDirection: 'row-reverse',
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
            transform: 'rotate(180deg)', // 펼쳤을 때 180도 회전하여 위쪽을 향함
        },
        '& .MuiAccordionSummary-content': {
            marginLeft: theme.spacing(1),
            margin:'0px',
        },
}));
  
const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding:'0px',
    backgroundColor:'#eeeeee',
    //borderTop: '1px solid rgba(0, 0, 0, .125)',
}));


const EditEthernetInterface2 = ({ show, onHide, data }) => {
    const [expanded, setExpanded] = useState(['panel1', 'panel2', 'panel3']);
    const [generalInfo, setGeneralInfo] = useState({
        name: null,
        mac: null,
        type: 'Layer3',
        link: 'up',
        mode: null,
        speed_duplex_str: null,
        mtu: null,
        desc: null,
    });
    const [ipv4Info, setIpv4Info] = useState({
        mode: 'mode_manual',
        addrs: [],
        gateway: null,
        dns: null,
        routes: [],
    });
    const [profileInfo, setProfileInfo] = useState({
        name: '',
        admin_access: {
            ping_request: false,
            ping_reply: false,
            https: false,
            tftp: false,
            snmp: false,
            ssh: false,
            dhcp: false,
            arad_spn: false,
        },
        additional_access_list: {},
    });
    const [newAcl, setNewAcl] = useState(false);
    const [aclInfo, setAclInfo] = useState({
        prof_id: '',
        name: '',
        order_no: '',
        enable: '2',
        protocol: 1,
        action: 1,
        src_ip: '',
        src_port: '',
        dst_ip: '',
        dst_port: '',
        desc: '',
    });
    const [aclNameError, setAclNameError] = useState('');
    const [aclOrderError, setAclOrderError] = useState('');
    const [aclSrcIpError, setAclSrcIpError] = useState('');
    const [aclSrcPortError, setAclSrcPortError] = useState('');
    const [aclDstIpError, setAclDstIpError] = useState('');
    const [aclDstPortError, setAclDstPortError] = useState('');
    const [profiles, setProfiles] = useState([]);
    const [selectedProfile, setSelectedProfile] = useState({});
    const [initProfile, setInitProfile] = useState({});
    const [modalProfileList, setModalProfileList] = useState(false);
    const [modalAddProfile, setModalAddProfile] = useState(false);
    
    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const [closeFlag, setCloseFlag] = useState(false);

    const style = useMemo(() => ({
        width: '1000px',
        maxHeight: '87vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);
    
    const clearData = () => {
        setGeneralInfo({
            name: null,
            mac: null,
            type: 'Layer3',
            link: 'up',
            mode: null,
            speed_duplex_str: null,
            mtu: null,
            desc: null,
        });
        setIpv4Info({
            mode: 'mode_manual',
            addrs: [],
            gateway: null,
            dns: null,
            routes: [],
        });
        setProfileInfo({
            name: '',
            admin_access: {
                ping_request: false,
                ping_reply: false,
                https: false,
                tftp: false,
                snmp: false,
                ssh: false,
                dhcp: false,
                arad_spn: false,
            },
            additional_access_list: {},
        });
        setNewAcl(false);
        setAclInfo({
            prof_id: '',
            name: '',
            order_no: '',
            enable: '2',
            protocol: 1,
            action: 1,
            src_ip: '',
            src_port: '',
            dst_ip: '',
            dst_port: '',
            desc: '',
        });
        setAclNameError('');
        setAclOrderError('');
        setAclSrcIpError('');
        setAclSrcPortError('');
        setAclDstIpError('');
        setAclDstPortError('');
        setProfiles([]);
        setSelectedProfile({});
        setInitProfile({});
        setModalProfileList(false);
        setModalAddProfile(false);
        setExpanded(['panel1', 'panel2', 'panel3']);
        setCmdData([]);
        setModalBulkCmd(false);
        setErrorMessage('');
        setErrorModal(false);
    }

    const handleClose = () => {
        onHide();
        clearData();
        setCloseFlag(false);
    }

    const getEthernetInfo = async() => {
        // try {
        //     const response = await api.get(API_URL + String(data));
        //     if (response.data) {
        //         console.log(response.data);
        //         updateShowData(response.data);
        //     } else {
        //     throw new Error('failed to obtain all ethernet info');
        //     }
        // } catch (error) {
        //     console.log(error);
        // }
        let cmd = CvtNtwsEthCmd.getEthShowToBulkCmd(data);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowData(ret.data);
    }

    const updateShowData = (recvData) => {
        updateShowDataGeneral(recvData);
        updateShowDataIpv4(recvData.ipv4_config);
        updateShowDataProfile(recvData.mgmt_profile);
    }

    const updateShowDataGeneral = (data) => {
        let temp = {...generalInfo};

        temp.uuid = data.uuid;
        temp.name = data.intf_name;
        temp.mac = data.intf_mac_addr;
        temp.type = data.intf_type;
        temp.link = data.eth_info.link_state;
        temp.mode = data.eth_info.selected_mode;
        temp.speed_duplex_str =
            String(data.eth_info.link_speed) +
            '/' +
            String(data.eth_info.link_duplex);
        temp.mtu = data.intf_mtu;
        temp.desc = data.intf_desc;
        setGeneralInfo(temp);
    }

    const updateShowDataIpv4 = (data) => {
        let temp = {...ipv4Info};
        let addrs = [];
        let routes = [];

        if (data.ip_addr_infos.length > 0) {
            for (let addr of data.ip_addr_infos) {
                addrs.push({ ip: addr.ip_addr, prefix: addr.net_mask });
            }
        }
        if (data.route_infos.length > 0) {
            for (let route of data.route_infos) {
            routes.push({
                ip: route.ip_addr,
                net_mask: route.net_mask,
                gateway: route.gateway,
                metric: route.metric,
            });
            }
        }
        temp.mode = data.enable_dhcp ? 'mode_dhcp' : 'mode_manual';
        temp.addrs = addrs;
        temp.gateway = data.gateway;
        temp.dns = data.dns;
        temp.routes = routes;
        setIpv4Info(temp);
    }

    const updateShowDataProfile = (data) => {
        let temp = {...profileInfo};
        let additional_access_list = [];

        if (data.additional_access.length > 0) {
            for (let access of data.additional_access) {
                additional_access_list.push({
                    prof_id: access.prof_id,
                    order_no: access.order_no,
                    enable: String(access.enable),
                    name: access.name,
                    protocol: access.protocol,
                    protocol_str: getProtocolToStr(access.protocol),
                    action: access.action,
                    action_str: getActionToStr(access.action),
                    src_ip: access.src_ip_addr,
                    src_port: access.src_port,
                    dst_ip: access.dst_ip_addr,
                    dst_port: access.dst_port,
                    desc: access.service_desc,
                });
            }
        }
        temp.name = data.profile_name;
        temp.additional_access_list = additional_access_list;
        setProfileInfo(temp);
        setSelectedProfile({
            uuid: data.uuid,
            profile_name: data.profile_name,
        });
    }

    const getProtocolToStr = (val) => {
        if (val === 1) {
            return 'TCP';
        } else if (val === 2) {
            return 'UDP';
        } else if (val === 3) {
            return 'ICMP';
        } else if (val === 4) {
            return 'ANY';
        } else {
            return 'unknown(' + String(val) + ')';
        }
    }

    const getActionToStr = (val) => {
        if (val === 1) {
            return 'ACCEPT';
        } else if (val === 2) {
            return 'DROP';
        } else if (val === 3) {
            return 'REJECT';
        } else if (val === 4) {
            return 'RETURN';
        } else {
            return 'unknown(' + String(val) + ')';
        }
    }

    const getProfiles = async() => {
        setInitProfile({
            uuid: selectedProfile.uuid,
            profile_name: selectedProfile.profile_name,
        })
        setModalProfileList(true);
        getAllProfiles();
    }

    const getAllProfiles = async() => {
        // try {
        //     const response = await api.get(API_PROFILE_URL + 'all');
        //     if (response.data) {
        //         console.log(response.data);
        //         setProfiles(response.data);
        //     } else {
        //         throw new Error('failed to obtain all ethernet info');
        //     }
        // } catch (error) {
        //     console.log(error);
        // }
        let cmd = CvtNtwsEthProfileCmd.getEthProfileShowAllToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        
        setProfiles(ret.data);
    }

    const handleEditProfile = (data) => {

        setAclInfo({
            prof_id: data.prof_id,
            name: data.name,
            order_no: String(data.order_no),
            enable: data.enable,
            protocol: String(data.protocol),
            action: String(data.action),
            src_ip: data.src_ip,
            src_port: data.src_port,
            dst_ip: data.dst_ip,
            dst_port: data.dst_port,
            desc: data.desc,
        });
        setModalAddProfile(true);
    }

    const deleteAddress = (index) => {
        let temp = {...profileInfo};
        temp.additional_access_list.splice(index, 1);
        setProfileInfo(temp);
    }

    const handleChange = (event, id) => {
        const { value } = event.target;
        
        if (id === 'acl_name') {
            setAclInfo((prev) => ({
                ...prev,
                name: value,
            }));

            checkAccessName(value);
        } else if (id === 'acl_order_no') {
            // 먼저 상태를 업데이트하고 검증
            setAclInfo((prev) => ({
                ...prev,
                order_no: value,
            }));
            
            // 검증 실행
            checkOrderValue(value);
        } else if (id === 'acl_src_ip') {
            setAclInfo((prev) => ({
                ...prev,
                src_ip: value,
            }));
            checkAccessSrcIp(value);
        } else if (id === 'acl_src_port') {
            setAclInfo((prev) => ({
                ...prev,
                src_port: value,
            }));
            checkAccessSrcPort(value);
        } else if (id === 'acl_dst_ip') {
            setAclInfo((prev) => ({
                ...prev,
                dst_ip: value,
            }));
            checkAccessDstIp(value);
        } else if (id === 'acl_dst_port') {
            setAclInfo((prev) => ({
                ...prev,
                dst_port: value,
            }));
            checkAccessDstPort(value);
        } else if (id === 'acl_desc') {
            setAclInfo((prev) => ({
                ...prev,
                desc: value,
            }));
        }
    }

    const checkOrderValue = (value) => {
        // 빈 값일 때는 에러 표시하지 않음 (선택사항)
        if (value === '') {
            setAclOrderError('');
            return true;
        }
        
        const numValue = Number(value);
        if (isNaN(numValue) || numValue < 1 || numValue > 99999) {
            setAclOrderError('Order 범위가 맞지 않습니다.(1~99999)');
            return false;
        } else {
            setAclOrderError('');
            return true;
        }
    }

    const checkAccessName = (name) => {
    // 빈 값일 때는 에러 표시하지 않음
        if (name === '') {
            setAclNameError('');
            return true;
        }
        
        // 편집 모드일 때는 원래 이름과 같으면 중복 체크 안함
        if (!newAcl && aclInfo.name === name) {
            setAclNameError('');
            return true;
        }

        // 기존 목록에서 중복 체크
        if (profileInfo.additional_access_list && profileInfo.additional_access_list.length > 0) {
            const isDuplicate = profileInfo.additional_access_list.some(access => {
                // 편집 모드일 때는 자기 자신 제외 (prof_id로 구분)
                if (!newAcl && access.prof_id === aclInfo.prof_id) {
                    return false;
                }
                return access.name === name;
            });
            
            if (isDuplicate) {
                setAclNameError('현재 목록에 중복된 이름이 있습니다.');
                return false;
            }
        }

        setAclNameError('');
        return true;
    }

    const checkIp = (ip, setErrorFunction) => {
        // 빈 값일 때는 에러 표시하지 않음
        if (ip === '') {
            setErrorFunction('');
            return true;
        }

        // 서버 규칙 함수 참고
        const checkServerRuleIpPrefix = (ip) => {
            let ret = true;
            let str = '';
            if (ip.length === 0) {
                ret = false;
                str = 'IP를 입력해야 합니다.';
                return { ret, str };
            }
            var validStart = /^[0-9]/;
            if (!validStart.test(ip)) {
                ret = false;
                str = 'IP의 시작은 숫자만 입력 할수 있습니다.';
            }
            if (ret === true) {
                var validText = /^[0-9./]*$/;
                if (!validText.test(ip)) {
                    ret = false;
                    str = "숫자, '.', '/'만 입력 할수 있습니다.";
                }
            }
            if (ret === true) {
                var validEnd = /[0-9]$/;
                if (!validEnd.test(ip)) {
                    ret = false;
                    str = 'IP의 끝은 숫자만 입력 할수 있습니다.';
                }
            }
            if (ret === true) {
                const arr = ip.split('/');
                if (arr.length === 1) {
                    // IP만 입력
                    const ipRegex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
                    const match = arr[0].match(ipRegex);
                    if (!match) {
                        ret = false;
                        str = 'IP 형식이 맞지 않습니다.';
                    } else {
                        for (let i = 1; i <= 4; i++) {
                            const octet = parseInt(match[i], 10);
                            if (octet < 0 || octet > 255) {
                                ret = false;
                                str = 'IP 형식이 맞지 않습니다.';
                            }
                        }
                    }
                } else if (arr.length === 2) {
                    // IP + Prefix 입력
                    const ipRegex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
                    const match = arr[0].match(ipRegex);
                    if (!match) {
                        ret = false;
                        str = 'IP 형식이 맞지 않습니다.';
                    } else {
                        for (let i = 1; i <= 4; i++) {
                            const octet = parseInt(match[i], 10);
                            if (octet < 0 || octet > 255) {
                                ret = false;
                                str = 'IP 형식이 맞지 않습니다.';
                            }
                        }
                        if (Number(arr[1]) > 32) {
                            ret = false;
                            str = 'prefix가 32보다 큽니다.';
                        }
                    }
                }
            } else {
                ret = false;
                str = '형식(IP or IP/Prefix)이 맞지 않습니다.';
            }
            return { ret, str };
        };

        // 실제 검증
        const val = checkServerRuleIpPrefix(ip);
        if (val.ret !== true) {
            setErrorFunction(val.str);
            return false;
        }

        const arr = ip.split('/');
        const arrIp = arr[0].split('.');
        if (Number(arr[1]) !== 32) {
            if (arrIp[0] === 0) {
                setErrorFunction('IP 형식이 맞지 않습니다.');
                return false;
            }
        } else {
            if (arrIp[0] === 0) {
                setErrorFunction('IP 형식이 맞지 않습니다.');
                return false;
            }
            if (arrIp[3] === 0) {
                setErrorFunction('Prefix 32bit에 0번 IP가 사용될 수 없습니다.');
                return false;
            }
        }
        setErrorFunction('');
        return true;
    }

    const checkAccessSrcIp = (ip) => {
        return checkIp(ip, setAclSrcIpError);
    }

    const checkAccessDstIp = (ip) => {
        return checkIp(ip, setAclDstIpError);
    }

   const checkPortDuplicate = (port_list) => {
        let ret = true;
        let str = '';
        for (let idx = 0; idx < port_list.length; idx++) {
            const arrPort = port_list[idx].split(':');
            for (let idx2 = 0; idx2 < idx; idx2++) {
                const arrPort2 = port_list[idx2].split(':');
                if (arrPort.length === 2 && arrPort2.length === 2) {
                    if (
                        Number(arrPort[0]) <= Number(arrPort2[0]) &&
                        Number(arrPort[1]) >= Number(arrPort2[0])
                    ) {
                        ret = false;
                        str = 'port가 중첩됩니다(1)';
                        break;
                    } else if (
                        Number(arrPort[0]) <= Number(arrPort2[1]) &&
                        Number(arrPort[1]) >= Number(arrPort2[1])
                    ) {
                        ret = false;
                        str = 'port가 중첩됩니다(2)';
                        break;
                    }
                } else if (arrPort.length === 2 && arrPort2.length === 1) {
                    if (
                        Number(arrPort[0]) <= Number(arrPort2[0]) &&
                        Number(arrPort[1]) >= Number(arrPort2[0])
                    ) {
                        ret = false;
                        str = 'port가 중첩됩니다(3)';
                        break;
                    }
                } else if (arrPort.length === 1 && arrPort2.length === 2) {
                    if (
                        Number(arrPort[0]) >= Number(arrPort2[0]) &&
                        Number(arrPort[0]) <= Number(arrPort2[1])
                    ) {
                        ret = false;
                        str = 'port가 중첩됩니다(4)';
                        break;
                    }
                } else if (arrPort.length === 1 && arrPort2.length === 1) {
                    if (Number(arrPort[0]) === Number(arrPort2[0])) {
                        ret = false;
                        str = 'port가 중첩됩니다(5)';
                        break;
                    }
                }
            }
        }
        return { ret, str };
    };

    const checkPortRange = (port_list) => {
        let ret = true;
        let str = '';
        for (let idx = 0; idx < port_list.length; idx++) {
            const arrPort = port_list[idx].split(':');
            if (arrPort.length === 2) {
                if (Number(arrPort[0]) >= Number(arrPort[1])) {
                    ret = false;
                    str = '시작 port가 끝 port보다 같거나 큽니다.';
                    break;
                }
            }
        }
        return { ret, str };
    };

    const checkPortValue = (port, setErrorFunction) => {
        // 빈 값일 때는 에러 표시하지 않음
        if (port.length === 0) {
            setErrorFunction('');
            return true;
        }

        // 시작은 숫자만 입력
        const validStart = /^[1-9]/;
        if (!validStart.test(port)) {
            setErrorFunction('port의 시작은 숫자만 입력 할수 있습니다.');
            return false;
        }

        // 숫자, ':', ',' 입력만 허용
        const validText = /^[0-9:,]*$/;
        if (!validText.test(port)) {
            setErrorFunction("숫자, ':', ','만 입력 할수 있습니다.");
            return false;
        }

        // 끝은 숫자만 입력
        const validEnd = /[0-9]$/;
        if (!validEnd.test(port)) {
            setErrorFunction('port의 끝은 숫자만 입력 할수 있습니다.');
            return false;
        }

        // 구간 분리
        const port_list = port.split(',');
        if (port_list.length > 10 || port_list.length === 0) {
            setErrorFunction('최소 1개, 최대 10개 포트(구간)만 설정 가능합니다.');
            return false;
        }

        // 각 구간별 형식 체크
        for (let idx = 0; idx < port_list.length; idx++) {
            const arrPort = port_list[idx].split(':');
            if (arrPort.length > 2) {
                setErrorFunction('한 구간만 설정 가능합니다.');
                return false;
            }
            if (arrPort.length === 2) {
                for (let val of arrPort) {
                    const data = checkRulePortType(val);
                    if (data.ret !== true) {
                        setErrorFunction(data.str);
                        return false;
                    }
                }
            } else {
                const data = checkRulePortType(arrPort[0]);
                if (data.ret !== true) {
                    setErrorFunction(data.str);
                    return false;
                }
            }
        }

        // 범위 체크
        const rangeCheck = checkPortRange(port_list);
        if (rangeCheck.ret !== true) {
            setErrorFunction(rangeCheck.str);
            return false;
        }

        // 중복 체크
        const dupCheck = checkPortDuplicate(port_list);
        if (dupCheck.ret !== true) {
            setErrorFunction(dupCheck.str);
            return false;
        }

        // 모든 검증 통과
        setErrorFunction('');
        return true;
    };

    const checkAccessSrcPort = (port) => {
        return checkPortValue(port, setAclSrcPortError);
    }

    const checkAccessDstPort = (port) => {
        return checkPortValue(port, setAclDstPortError);
    }

    const handleApply = async() => {
        const sendData = buildSendData();
        console.log(sendData);
        // try {
        //     const response = await api.put(
        //         API_URL + String(data),
        //         sendData
        //     );
        //     console.log(response.data);
        // } catch (error) {
        //     console.log(error);
        // }
        let cmdList = [];
        let cmd = CvtNtwsEthCmd.getEthModifyToBulkCmd(String(data), sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildSendData = () => {
        let ip_addr_infos = [];
        let eth_info = {};
        let ipv4_config = {};
        let route_infos = [];
        let sendData = {};

        if (ipv4Info.addrs.length > 0) {
            for (let ipv4 of ipv4Info.addrs) {
                ip_addr_infos.push({
                    ip_addr: ipv4.ip,
                    net_mask: ipv4.prefix,
                });
            }
        }

        if (ipv4Info.routes.length > 0) {
            for (let route of ipv4Info.routes) {
                route_infos.push({
                    ip_addr: route.ip,
                    net_mask: route.net_mask,
                    gateway: route.gateway,
                    metric: route.metric,
                });
            }
        }

        eth_info = {
            link_state: generalInfo.link,
            selected_mode: generalInfo.mode,
        };

        ipv4_config = {
            enable_dhcp: ipv4Info.mode === 'mode_dhcp' ? true : false,
            ip_addr_infos: ip_addr_infos,
            gateway: ipv4Info.gateway,
            dns: ipv4Info.dns,
            route_infos: route_infos,
        };

        sendData = {
            uuid: generalInfo.uuid,
            // intf_name: generalInfo.name,
            intf_type: generalInfo.type,
            intf_desc: generalInfo.desc,
            // intf_mac_addr: generalInfo.mac,
            intf_mtu: Number(generalInfo.mtu),
            // curr_gw: "",
            // curr_ip_addr: ip_addr_infos,
            eth_info: eth_info,
            ipv4_config: ipv4_config,
            mgmt_profile: {},
        };

        return sendData;
    }



    const handleExpandedChange = (panel) => (event, newExpanded) => {
        if (newExpanded) {
            setExpanded((prevExpanded) => [...prevExpanded, panel]);
        } else {
            setExpanded((prevExpanded) => prevExpanded.filter((item) => item !== panel));
        }
    };

    const resetAclInfo = () => {
        setAclInfo({
            prof_id: '',
            name: '',
            order_no: '',
            enable: '2',
            protocol: 1,
            action: 1,
            src_ip: '',
            src_port: '',
            dst_ip: '',
            dst_port: '',
            desc: '',
        });
        setAclNameError('');
        setAclOrderError('');
        setAclSrcIpError('');
        setAclSrcPortError('');
        setAclDstIpError('');
        setAclDstPortError('');
        setNewAcl(false);
    }

    const handleAddProfile = () => {
        setNewAcl(true);
        setModalAddProfile(true);
    }

    const handleCloseAddProfile = () => {
        resetAclInfo();
        setModalAddProfile(false);
    }

    const handleAddProfileList = () => {
        let temp = {...profileInfo};

        if (newAcl) {
            let newAccess = {
                prof_id: '', // 새로 추가하는 항목이므로 prof_id는 빈 문자열로 설정
                name: aclInfo.name,
                order_no: aclInfo.order_no,
                enable: aclInfo.enable,
                protocol: aclInfo.protocol,
                action: aclInfo.action,
                src_ip: aclInfo.src_ip,
                src_port: aclInfo.src_port,
                dst_ip: aclInfo.dst_ip,
                dst_port: aclInfo.dst_port,
                desc: aclInfo.desc,
                protocol_str: getProtocolToStr(aclInfo.protocol),
                action_str: getActionToStr(aclInfo.action),
            };
            temp.additional_access_list = [...temp.additional_access_list, newAccess];
        } else {
            const index = temp.additional_access_list.findIndex(access => access.prof_id === aclInfo.prof_id);
            if (index !== -1) {
                temp.additional_access_list[index] = {
                    ...temp.additional_access_list[index],
                    name: aclInfo.name,
                    order_no: aclInfo.order_no,
                    enable: aclInfo.enable,
                    protocol: aclInfo.protocol,
                    action: aclInfo.action,
                    src_ip: aclInfo.src_ip,
                    src_port: aclInfo.src_port,
                    dst_ip: aclInfo.dst_ip,
                    dst_port: aclInfo.dst_port,
                    desc: aclInfo.desc,
                    protocol_str: getProtocolToStr(aclInfo.protocol),
                    action_str: getActionToStr(aclInfo.action),
                };
            }
        }
        setProfileInfo(temp);
        resetAclInfo();
        setModalAddProfile(false);
    }

    const handleCloseProfileList = () => {
        setSelectedProfile({
            uuid: initProfile.uuid,
            profile_name: initProfile.profile_name,
        });
        setModalProfileList(false);
    }

    const handleProfileListChange = (event) => {
        const selectedUuid = event.target.value;
        const selectedProfileData = profiles.find(profile => profile.uuid === selectedUuid);
        
        if (selectedProfileData) {
            setSelectedProfile({
                uuid: selectedProfileData.uuid,
                profile_name: selectedProfileData.profile_name,
            });
        }
    }

    const handleApplyProfileList = async () => {
        const selectedProfileData = profiles.find(profile => profile.uuid === selectedProfile.uuid);
        
        if (selectedProfileData) {
            setProfileInfo({
                ...profileInfo,
                name: selectedProfileData.profile_name
            });

            setInitProfile({
                uuid: selectedProfileData.uuid,
                profile_name: selectedProfileData.profile_name,
            });
        }

        // try {
        //     const response = await api.get(
        //         API_PROFILE_URL + String(selectedProfile.uuid)
        //     );
        //     if (response.data) {
        //         console.log(response.data);
        //         updateShowDataProfile(response.data);
        //     } else {
        //         throw new Error('failed to obtain all ethernet info');
        //     }
        // } catch (error) {
        //     console.log(error);
        // }
        let cmd = CvtNtwsEthProfileCmd.getEthProfileShowToBulkCmd(String(selectedProfile.uuid));
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateShowDataProfile(ret.data);
        setModalProfileList(false);
    }


    const saveProfile = async() => {
        const sendData = buildSendProfileData(selectedProfile.uuid);
        console.log(sendData);

        let cmdList = [];
        let cmd = CvtNtwsEthProfileCmd.getEthProfileModifyToBulkCmd(String(selectedProfile.uuid), sendData);

        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildSendProfileData = (uuid) => {
        let sendData = {};
        let admin_access = [];
        let additional_access_list = [];

        if (profileInfo.additional_access_list.length > 0) {
            for (let access of profileInfo.additional_access_list) {
                additional_access_list.push({
                    prof_id: access.prof_id,
                    order_no: Number(access.order_no),
                    enable: Number(access.enable),
                    name: access.name,
                    protocol: Number(access.protocol),
                    action: Number(access.action),
                    src_ip_addr: access.src_ip,
                    src_port: access.src_port,
                    dst_ip_addr: access.dst_ip,
                    dst_port: access.dst_port,
                    service_desc: access.desc,
                    //action: Number(1), // use?
                });
            }
        
        }

        sendData = {
            uuid: uuid,
            active: 1,
            profile_name: profileInfo.name,
            default_access: admin_access,
            additional_access: additional_access_list,
            used_by: generalInfo.name,
        };

        return sendData;
    }

    const applyServer = async() => {
        // try {
        //     const response = await api.put(
        //     API_PROFILE_URL +
        //         String(selectedProfile.uuid) +
        //         '/' +
        //         String(generalInfo.uuid)
        //     );
        //     if (response.data) {
        //     console.log(response.data);
        //     } else {
        //     throw new Error('failed to obtain all ethernet info');
        //     }
        // } catch (error) {
        //     console.log(error);
        // }
        let cmdList = [];
        let cmd = CvtNtwsEthProfileCmd.getEthProfileMapServerToBulkCmd(String(selectedProfile.uuid), String(generalInfo.uuid));
        cmdList.push(cmd);
        setCmdData(cmdList);
        setModalBulkCmd(true);
        setCloseFlag(true);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        if (!closeFlag) {
            clearData();
            onHide();
        }
    }

    useEffect(() => {
        if (modalProfileList) {
            console.log(selectedProfile);
        }
    }, [selectedProfile, modalProfileList]);

    useEffect(() => {
        if (modalAddProfile) {
            console.log(aclInfo);
        }
    }, [aclInfo, modalAddProfile]);

    useEffect(() => {
        if (show) {
            getEthernetInfo();
            getAllProfiles();
        }
    }, [show]);

    return (
        <Modal
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
        >
            <Box sx={style}>
                <div style={{
                    display: 'flex', 
                    flexDirection: 'column', // 자식 요소를 세로로 정렬
                    height: '100%', // 박스 내부 높이를 100%로 설정하여 모든 내용을 감싸도록 조정
                    borderRadius: '2px'
                }}>
                    <div style={{
                        display: 'flex', 
                        justifyContent: 'left', 
                        alignItems: 'center',
                        backgroundColor: '#171C61', 
                        color: 'white', 
                        borderRadius: '2px 2px 0 0', 
                        height: '60px',
                    }}>
                        <div style={{margin:'10px', marginLeft:'15px', fontSize:'20px', fontWeight:'500'}}>
                            Ethernet Interface
                        </div>
                    </div>
                    <div style={{ padding: 16, overflowY: 'auto' }}>
                        <Card>
                            <Accordion expanded={expanded.includes('panel1')} onChange={handleExpandedChange('panel1')}>
                                <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                                    <Typography sx={{fontSize:'16px'}}>&nbsp;&nbsp;General</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{width:'100px', padding:'5px 0px', fontSize:'13px'}}>Name</div>
                                        <TextField
                                            autoComplete='off'
                                            id='Name'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.name || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'30px'}}>MAC Address</div>
                                        <TextField
                                            autoComplete='off'
                                            id='macAddress'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.mac || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'30px'}}>Type</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', opacity:'0.8', cursor: 'not-allowed' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={generalInfo.type === 'Layer2' ? 'Layer2' : 'Layer3'}
                                                //onChange={handleWanTypeChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="Layer2" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="Layer2" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '0px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="Layer3" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="Layer3" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{width:'100px', padding:'5px 0px', fontSize:'13px'}}>Mode</div>
                                        <TextField
                                            autoComplete='off'
                                            id='mode'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.mode || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'30px'}}>MTU</div>
                                        <TextField
                                            autoComplete='off'
                                            id='mtu'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.mtu || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'30px'}}>Desc</div>
                                        <TextField
                                            autoComplete='off'
                                            id='desc'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.desc || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px'}}>Link</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', opacity:'0.8', cursor: 'not-allowed' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={generalInfo.link === 'up' ? 'up' : 'down'}
                                                //onChange={handleWanTypeChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="up" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="UP" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '0px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="down" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="DOWN" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'76px'}}>Speed/Duplex</div>
                                        <TextField
                                            autoComplete='off'
                                            id='speed_duplex_str'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={generalInfo.speed_duplex_str || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                    </Typography>
                                </AccordionDetails>
                            </Accordion>
                        </Card>
                        <Card sx={{marginTop:'10px'}}>
                             <Accordion expanded={expanded.includes('panel2')} onChange={handleExpandedChange('panel2')}>
                                <AccordionSummary aria-controls="panel2d-content" id="panel2d-header">
                                    <Typography sx={{fontSize:'16px'}}>&nbsp;&nbsp; IPv4</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{ width:'90px', padding:'5px 0px', fontSize:'13px'}}>Mode</div>
                                        <FormControl sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', opacity:'0.8', cursor: 'not-allowed' }}>
                                            <RadioGroup
                                                row
                                                aria-labelledby="demo-controlled-radio-buttons-group"
                                                name="controlled-radio-buttons-group"
                                                value={ipv4Info.mode === 'mode_manual' ? 'mode_manual' : 'mode_dhcp'}
                                                //onChange={handleWanTypeChange}
                                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                            >
                                                <FormControlLabel 
                                                    value="mode_manual" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="Manual" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '0px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                                <FormControlLabel 
                                                    value="mode_dhcp" 
                                                    control={<Radio sx={{'&.Mui-checked':{color:'#171C61'}}}/>} 
                                                    label="DHCP" 
                                                    labelPlacement='start'
                                                    sx={{
                                                        marginLeft: '16px',
                                                        '.MuiFormControlLabel-label': { fontSize: '13px' },
                                                        pointerEvents: 'none', // 클릭 이벤트 차단
                                                    }}
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    </Typography>
                                    <Typography component='div' style={{
                                        display:'flex', 
                                        justifyContent:'left', 
                                        alignItems:'flex-start', // center에서 flex-start로 변경
                                        padding:'5px 20px'
                                    }}>
                                        <div style={{ width:'90px', padding:'5px 0px', fontSize:'13px'}}>IP Address</div>
                                        <TableContainer 
                                            sx={{
                                                maxHeight: '60vh', // 최대 높이 설정
                                                overflowY: 'auto', // 세로 스크롤 활성화
                                                overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                                                width: '200px',
                                                backgroundColor: '#EEEEEE',
                                            }}
                                        >
                                            <Table
                                                stickyHeader aria-label="sticky table"
                                                size={'small'}
                                            >
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'70%', padding:'4px 8px 4px 16px', fontWeight:'bold' }}>IP</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'30%', padding:'4px 16px 4px 8px', fontWeight:'bold' }}>Prefix</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {ipv4Info.addrs && ipv4Info.addrs.length > 0 ? (
                                                        ipv4Info.addrs.map((addr, index) => (
                                                            <TableRow key={index} hover role="checkbox" tabIndex={-1}>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{addr.ip}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{addr.prefix}</TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        null
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                        <div style={{ width:'100px', padding:'5px 0px', fontSize:'13px', paddingLeft:'30px'}}>Routes</div>
                                        <TableContainer 
                                            sx={{
                                                maxHeight: '60vh', // 최대 높이 설정
                                                overflowY: 'auto', // 세로 스크롤 활성화
                                                overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                                                width: '500px',
                                                backgroundColor: '#EEEEEE',
                                            }}
                                        >
                                            <Table
                                                stickyHeader aria-label="sticky table"
                                                size={'small'}
                                            >
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'25%', padding:'4px 8px 4px 16px', fontWeight: 'bold'}}>IP</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'25%', padding:'4px 8px 4px 8px', fontWeight: 'bold'}}>Netmask</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'25%', padding:'4px 8px 4px 8px', fontWeight: 'bold'}}>Gateway</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', width:'25%', padding:'4px 8px 4px 8px', fontWeight: 'bold'}}>Metric</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {ipv4Info.route_infos && ipv4Info.route_infos.length > 0 ? (
                                                        ipv4Info.route_infos.map((route, index) => (
                                                            <TableRow key={index} hover role="checkbox" tabIndex={-1}>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{route.ip}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{route.net_mask}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{route.gateway}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px'}}>{route.metric}</TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        null
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{width:'90px', padding:'5px 0px', fontSize:'13px'}}>Gateway</div>
                                        <TextField
                                            autoComplete='off'
                                            id='gateway'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={ipv4Info.gateway || ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{width:'90px', padding:'5px 0px', fontSize:'13px', paddingLeft:'50px'}}>DNS</div>
                                        <TextField
                                            autoComplete='off'
                                            id='dns'
                                            variant="standard"
                                            style={{width:'180px'}}
                                            value={ipv4Info.dns && Array.isArray(ipv4Info.dns) ? ipv4Info.dns.join(', ') : ''}
                                            InputProps={{
                                                readOnly: true,
                                            }}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:before': {
                                                        borderBottom: '1px dashed #bdbdbd', // 대쉬 밑줄
                                                    },
                                                    '&:after': {
                                                        borderBottom: 'none', // 활성화 시 밑줄 제거
                                                    },
                                                },
                                            }}
                                        />
                                    </Typography>
                                </AccordionDetails>
                            </Accordion>
                        </Card>
                        <Card sx={{marginTop:'10px', marginBottom:'10px'}}>
                            <Accordion expanded={expanded.includes('panel3')} onChange={handleExpandedChange('panel3')}>
                                <AccordionSummary aria-controls="panel3d-content" id="panel3d-header">
                                    <Typography sx={{fontSize:'16px'}}>&nbsp;&nbsp;Management Profile</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{width:'90px', padding:'5px 0px', fontSize:'13px'}}>Name</div>
                                        <TextField
                                            autoComplete='off'
                                            id='profile_name'
                                            variant="standard"
                                            style={{width:'350px'}}
                                            value={profileInfo.name || ''}
                                            onChange={(e) => setProfileInfo({...profileInfo, name: e.target.value})}
                                            sx={{
                                                '& .MuiInputBase-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                },
                                                '& .MuiInput-root': {
                                                    fontSize:'13px', // 글씨 크기
                                                    color: '#000', // 텍스트 색상 유지
                                                    '&:after': {
                                                        borderBottomColor: '#171C61', // 포커스 시 밑줄 색상
                                                    },
                                                },
                                            }}
                                        />
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            paddingLeft:'50px'
                                        }}>
                                            <Button
                                                onClick={getProfiles}
                                                color="primary"
                                                variant="contained"
                                                sx={{
                                                    backgroundColor:'#009688', 
                                                    '&:hover': { backgroundColor: '#24A498'},
                                                    fontSize:'10px',
                                                    padding:'4px 5px',
                                                    fontWeight:600,
                                                }}
                                            >
                                                PROFILE LOAD
                                            </Button>
                                            <Button 
                                                onClick={saveProfile} 
                                                color="primary" variant="contained" 
                                                sx={{marginLeft:'10px', 
                                                    backgroundColor:'#009688', 
                                                    '&:hover': { backgroundColor: '#24A498'},
                                                    fontSize:'10px',
                                                    padding:'4px 5px',
                                                    fontWeight:600,
                                                }}
                                            >
                                                PROFILE SAVE
                                            </Button>
                                            <Button 
                                                onClick={applyServer} 
                                                color="primary" variant="contained" 
                                                sx={{marginLeft:'10px', 
                                                    backgroundColor:'#009688', 
                                                    '&:hover': { backgroundColor: '#24A498'},
                                                    fontSize:'10px',
                                                    padding:'4px 5px',
                                                    fontWeight:600,
                                                }}
                                            >
                                                SERVER APPLY
                                            </Button>
                                        </div>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <div style={{padding:'5px 0px', fontSize:'13px'}}>Additional Allowed Service</div>
                                        <Button
                                            variant="contained"
                                            sx={{
                                                height:'23px',
                                                minWidth:'23px',
                                                margin:'0px 2px', 
                                                padding:'0px',
                                                marginLeft:'10px',
                                                boxShadow: 0,
                                                backgroundColor:'#eeeeee', '&:hover': { backgroundColor: '#DADADA'}
                                            }}
                                            onClick={handleAddProfile}
                                        >
                                            <AddCircleIcon sx={{ fontSize: '20px', color: '#000' }} />
                                        </Button>
                                    </Typography>
                                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                        padding:'5px 20px'}}
                                    >
                                        <TableContainer 
                                            sx={{
                                                maxHeight: '60vh', // 최대 높이 설정
                                                overflowY: 'auto', // 세로 스크롤 활성화
                                                overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                                                minWidth: '930px',
                                                width: 'auto',
                                                backgroundColor: '#EEEEEE',
                                            }}
                                        >
                                            <Table
                                                stickyHeader aria-label="sticky table"
                                                size={'small'}
                                            >
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 16px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Order</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Enable</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Name</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Protocol</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Action</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>SRC IP</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>SRC Port</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>DST IP</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>DST Port</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Desc</TableCell>
                                                        <TableCell align="left" sx={{fontSize:'12px', backgroundColor:'#eeeeee', padding:'4px 16px 4px 8px', whiteSpace: 'nowrap', fontWeight:'bold'}}>Del</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {profileInfo.additional_access_list && profileInfo.additional_access_list.length > 0 ? (
                                                        profileInfo.additional_access_list.map((addr, index) => (
                                                            <TableRow key={index} hover role="checkbox" tabIndex={-1}
                                                                onDoubleClick={() => handleEditProfile(addr)}
                                                            >
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 16px',whiteSpace: 'nowrap'}}>{addr.order_no}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap', opacity:'0.8', cursor: 'not-allowed'}}>
                                                                    <Checkbox
                                                                        checked={addr.enable === '1' ? true : false}
                                                                        disabled
                                                                        sx={{'&.Mui-checked':{color:'#171C61', pointerEvents: 'none', cursor: 'not-allowed', width:'16px', height:'16px'}}}
                                                                    />
                                                                </TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.name}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.protocol_str}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.action_str}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.src_ip}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.src_port}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.dst_ip}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.dst_port}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 8px 4px 8px', whiteSpace: 'nowrap'}}>{addr.desc}</TableCell>
                                                                <TableCell align="left" sx={{fontSize:'12px', padding:'4px 16px 4px 8px', whiteSpace: 'nowrap'}}>
                                                                    <Button
                                                                        variant="contained"
                                                                        sx={{
                                                                            height:'23px',
                                                                            minWidth:'23px',
                                                                            margin:'0px 2px',
                                                                            padding:'0px',
                                                                            boxShadow: 0,
                                                                            backgroundColor:'#eeeeee', '&:hover': { backgroundColor: '#E8DAD9'}
                                                                        }}
                                                                        onClick={() => deleteAddress(index)}
                                                                    >
                                                                        <CancelIcon sx={{ fontSize: '17px', color: '#ff0000ff' }} />
                                                                    </Button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        null
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Typography>
                                </AccordionDetails>
                            </Accordion>
                        </Card>
                    </div>
                </div>
                <Divider />
                <div style={{
                    padding:'10px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Button
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                    >
                        취소
                    </Button>
                    <Button 
                        onClick={handleApply} 
                        color="primary" variant="contained" 
                        sx={{marginLeft:'10px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        //disabled={allPass}
                    >
                        확인
                    </Button>
                </div>

                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
                <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />

                {/* Profile List 모달 */}
                <Dialog
                    open={modalProfileList} 
                    onClose={handleCloseProfileList} 
                    PaperProps={{
                        sx: {
                            minWidth: '400px',
                            '& .MuiDialogTitle-root + .MuiDialogContent-root': {
                                paddingTop: '10px',
                            },
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px', padding:'8px 16px'}}>
                        Profile 목록
                    </DialogTitle>
                    <DialogContent sx={{padding:'10px', paddingTop:'10px'}}>
                        <div style={{ display:'flex', justifyContent:'left', alignItems:'center', padding:'5px'}}>
                            <TextField
                                id='profile_list'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'380px'}}
                                value={selectedProfile.uuid || ''} 
                                onChange={handleProfileListChange}
                                sx={{
                                    '& .MuiInputBase-input': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize: '14px',
                                        '&:after': {
                                            borderBottomColor: '#171C61',
                                        },
                                    },
                                }}
                                SelectProps={{
                                    // 이 옵션을 추가하면 목록에 없는 값도 표시됩니다
                                    displayEmpty: true,
                                    renderValue: (selected) => {
                                        // 선택된 값이 profiles에 있으면 해당 profile_name을 표시
                                        const selectedProfileData = profiles.find(p => p.uuid === selected);
                                        if (selectedProfileData) {
                                            return selectedProfileData.profile_name;
                                        }
                                        // 없으면 selectedProfile의 profile_name을 표시 (default_mgmt_profile 등)
                                        return selectedProfile.profile_name || '';
                                    },
                                    MenuProps: {
                                        PaperProps: {
                                            sx: {
                                                '& .MuiMenuItem-root': {
                                                    fontSize: '14px',
                                                },
                                            },
                                        },
                                    },
                                }}
                            >
                                {profiles.map((option, index) => (
                                    <MenuItem key={index} value={option.uuid}>
                                        {option.profile_name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>
                    </DialogContent>
                    <Divider sx={{marginBottom:'10px'}}/>
                    <DialogActions sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'center',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        gap: '20px',
                        padding: '10px !important',
                        paddingTop: '10px !important',
                        '& > :not(:first-of-type)': {
                            marginLeft: 0,
                    }}}>
                        <Button 
                            onClick={handleApplyProfileList} 
                            color="primary" variant="contained" 
                            sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            //disabled={allPass}
                        >
                            확인
                        </Button>
                        <Button
                            onClick={handleCloseProfileList}
                            color="primary"
                            variant="contained"
                            sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                        
                    </DialogActions>
                </Dialog>

                {/* Profile 추가 모달 */}
                <Dialog
                    open={modalAddProfile}
                    onClose={handleCloseAddProfile}
                    PaperProps={{
                        sx: {
                            minWidth: '400px',
                            '& .MuiDialogTitle-root + .MuiDialogContent-root': {
                                paddingTop: '10px',
                            },
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'15px', padding:'8px 16px'}}>
                       {
                            newAcl ? 'ACL 생성' : 'ACL 수정'
                       }
                    </DialogTitle>
                    <DialogContent sx={{padding:'10px', paddingTop:'10px'}}>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Name</div>
                            <TextField
                                autoComplete='off'
                                id='acl_name'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.name || ''}
                                onChange={(e) => handleChange(e, 'acl_name')}
                                error={Boolean(aclNameError)}
                                helperText={aclNameError}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px', // 글씨 크기
                                        color: '#000', // 텍스트 색상 유지
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px', // 글씨 크기
                                        color: '#000', // 텍스트 색상 유지
                                        '&:after': {
                                            borderBottomColor: '#171C61', // 포커스 시 밑줄 색상
                                        },
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>OrderNo</div>
                            <TextField
                                autoComplete='off'
                                id='acl_order_no'
                                type="number"
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.order_no || ''}
                                onChange={(e) => handleChange(e, 'acl_order_no')}
                                error={Boolean(aclOrderError)}
                                helperText={aclOrderError}
                                inputProps={{
                                    min: 1,
                                    max: 99999,
                                    step: 1,
                                }}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: aclOrderError ? '#d32f2f' : '#171C61',
                                        },
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Enable</div>
                            <Checkbox
                                checked={aclInfo.enable === '1' ? true : false}
                                onChange={(e) => setAclInfo((prev) => ({
                                    ...prev,
                                    enable: e.target.checked ? '1' : '0',
                                }))}
                                sx={{
                                    height:'20px',
                                    width:'20px',
                                    '&.Mui-checked':{color:'#171C61'}
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Protocol</div>
                            <TextField
                                id='acl_protocol'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'290px'}}
                                value={Number(aclInfo.protocol)}
                                onChange={(e) => setAclInfo((prev) => ({
                                    ...prev,
                                    protocol: e.target.value
                                }))}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: '#171C61',
                                        },
                                    },
                                }}
                                SelectProps={{
                                    displayEmpty: true,
                                    renderValue: (selected) => {
                                        const selectedOption = protocolOptions.find(option => option.value === Number(selected));
                                        if (selectedOption) {
                                            return selectedOption.label;
                                        }
                                        return `${selected}`;
                                    },
                                    MenuProps: {
                                        PaperProps: {
                                            sx: {
                                                '& .MuiMenuItem-root': {
                                                    fontSize: '13px',
                                                },
                                            },
                                        },
                                    },
                                }}
                            >
                                {protocolOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Action</div>
                            <TextField
                                id='acl_action'
                                select
                                variant="standard"
                                size="small"
                                style={{width:'290px'}}
                                value={Number(aclInfo.action)}
                                onChange={(e) => setAclInfo((prev) => ({
                                    ...prev,
                                    action: e.target.value
                                }))}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: '#171C61',
                                        },
                                    },
                                }}
                                SelectProps={{
                                    displayEmpty: true,
                                    renderValue: (selected) => {
                                        // 선택된 값이 actionOptions에 있으면 해당 label을 표시
                                        const selectedOption = actionOptions.find(option => option.value === selected);
                                        if (selectedOption) {
                                            return selectedOption.label;
                                        }
                                        // 없으면 선택된 값 자체를 표시하거나 커스텀 처리
                                        return `${selected}`;
                                    },
                                    MenuProps: {
                                        PaperProps: {
                                            sx: {
                                                '& .MuiMenuItem-root': {
                                                    fontSize: '13px',
                                                },
                                            },
                                        },
                                    },
                                }}>
                                {actionOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Src IP</div>
                            <TextField
                                autoComplete='off'
                                id='acl_src_ip'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.src_ip || ''}
                                onChange={(e) => handleChange(e, 'acl_src_ip')}
                                error={Boolean(aclSrcIpError)}
                                helperText={aclSrcIpError}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: aclSrcIpError ? '#d32f2f' : '#171C61',
                                        },
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Src Port</div>
                            <TextField
                                autoComplete='off'
                                id='acl_src_port'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.src_port || ''}
                                onChange={(e) => handleChange(e, 'acl_src_port')}
                                error={Boolean(aclSrcPortError)}
                                helperText={aclSrcPortError}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: aclSrcPortError ? '#d32f2f' : '#171C61',
                                        },
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Dst IP</div>
                            <TextField
                                autoComplete='off'
                                id='acl_dst_ip'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.dst_ip || ''}
                                onChange={(e) => handleChange(e, 'acl_dst_ip')}
                                error={Boolean(aclDstIpError)}
                                helperText={aclDstIpError}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: aclDstIpError ? '#d32f2f' : '#171C61',
                                        },
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Dst Port</div>
                            <TextField
                                autoComplete='off'
                                id='acl_dst_port'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.dst_port || ''}
                                onChange={(e) => handleChange(e, 'acl_dst_port')}
                                error={Boolean(aclDstPortError)}
                                helperText={aclDstPortError}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                        '&:after': {
                                            borderBottomColor: aclDstPortError ? '#d32f2f' : '#171C61',
                                        },
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                        <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'10px'}}
                        >
                            <div style={{width:'70px', padding:'5px 0px', fontSize:'13px'}}>Desc</div>
                            <TextField
                                autoComplete='off'
                                id='acl_desc'
                                variant="standard"
                                style={{width:'290px'}}
                                value={aclInfo.desc || ''}
                                onChange={(e) => handleChange(e, 'acl_desc')}
                                sx={{
                                    '& .MuiInputBase-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiInput-root': {
                                        fontSize:'13px',
                                        color: '#000',
                                    },
                                    '& .MuiFormHelperText-root': {
                                        fontSize: '11px',
                                    },
                                }}
                            />
                        </Typography>
                    </DialogContent>
                    <Divider sx={{marginBottom:'10px'}}/>
                    <DialogActions 
                        sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'center',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        padding: '20px !important',        // 내부 padding
                        paddingTop: '0px !important',        // 내부 padding
                        paddingBottom: '10px !important',        // 내부 padding
                    }}>
                        <Button
                            onClick={handleCloseAddProfile}
                            color="primary"
                            variant="contained"
                            sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                        >
                            취소
                        </Button>
                        <Button 
                            onClick={handleAddProfileList} 
                            color="primary" variant="contained" 
                            sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            disabled={
                                // 에러가 있는 경우
                                Boolean(aclNameError) || 
                                Boolean(aclOrderError) || 
                                Boolean(aclSrcIpError) || 
                                Boolean(aclSrcPortError) || 
                                Boolean(aclDstIpError) || 
                                Boolean(aclDstPortError) ||
                                // 필수 필드가 비어있는 경우
                                !aclInfo.name.trim() ||
                                !aclInfo.order_no
                                // 이름과 OrderNo가 비어있거나 에러가 있으면 비활성화
                            }
                        >
                            확인
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Modal>
    )
}

export default EditEthernetInterface2;