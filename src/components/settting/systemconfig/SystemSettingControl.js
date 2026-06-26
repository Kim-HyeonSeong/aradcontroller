import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import GetAppIcon from '@mui/icons-material/GetApp';
import ErrorIcon from '@mui/icons-material/Error';
import { Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider, styled, Tabs } from '@mui/material';
import { getAllowSetting, getUserInfo } from '../../../service/Service';
import { applyCmd } from '../../bulk_cmd/api/ApplyCmdList';
import SwipeableViews from 'react-swipeable-views';
import SystemSettingServer from './menu/SystemSettingServer';
import SystemSettingSgw from './menu/SystemSettingSgw';
import SystemSettingPgw from './menu/SystemSettingPgw';
import SystemSettingDashboard from './menu/SystemSettingDashboard';
import SystemSettingLocation from './menu/SystemSettingLocation';
import SystemSettingProtocol from './menu/SystemSettingProtocol';
import * as CstDef from '../../../commons/CstDef';
import * as CvtStr from '../../../commons/ConvertValStr';
import * as CvtSysSetCmd from '../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import SesstionError from '../../cards/SesstionError';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import { use } from 'react';
import SystemSettingAddressConvertRule from './menu/addressConvertRule/SystemSettingAddressConvertRule';


const StyledTabs = styled((props) => (
    <Tabs
        {...props}
        TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
    />
    ))({
    '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        top: '33px',
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '70%',
        width: '100%',
        backgroundColor: 'white',
    },
    width: '100%', // 부모 요소 너비 차지
    overflowX: 'auto', // 가로 스크롤 활성화
    '& .MuiTabs-flexContainer': {
        flexWrap: 'nowrap', // 탭 항목들이 한 줄로만 나오도록 설정
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: theme.typography.fontWeightRegular,
        fontSize: theme.typography.pxToRem(15),
        color: '#383C77',
        minHeight: '30px', // 탭의 최소 높이 설정
        padding: '8px 16px',
        minWidth: 'auto', // 탭의 최소 너비를 auto로 설정하여 탭 크기 조절
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#383C77', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#383C77',
        },
    }),
);

const SystemSettingControl = () => {
    const [value, setValue] = useState(0);
    const [userPerm, setUserPerm] = useState(false);
    const [adminPerm, setAdminPerm] = useState('');
    const [systemInfo, setSystemInfo] = useState({
        server: {},
        sgw: {},
        pgw: {},
        dashboard: {},
        location: {},
        protocol: {}
    });
    const [locationTag, setLocationTag] = useState([]);
    const [originalLocationTagIds, setOriginalLocationTagIds] = useState([]);
    const [protocolInfo, setProtocolInfo] = useState([]);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false); // 명령어 모달 상태 추가
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false); // 에러 메시지 모달 상태 추가
    const [errorMessage, setErrorMessage] = useState(''); // 에러 메시지를 저장할 상태 추가

    const [modalConfirm, setModalConfirm] = useState(false); // 확인 메시지 모달 상태 추가

    const onExport = () => {

    };

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const getSystemSetting = async () => {
        let cmd = CvtSysSetCmd.getSysSetShowToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        console.log(ret.data);
        updateShowData(ret.data);
    };

    const updateShowData = (getData) => {
        if (getData === null) {
            setSystemInfo({});
        } else {
            const newSystemInfo = {
                server: {
                    version: getData.spn_controller_version,
                    siteName: getData.site_name,
                    dtls: getData.use_dtls === 'Y',
                    userAuthentication: getData.use_database === 'Y' ? 'db' :
                                        getData.use_ldap === 'Y' ? 'lda' :
                                        getData.use_radius === 'Y' ? 'radius' : '',
                    loginFailNum: Number(getData.login_fail_count),
                    loginBlockInterval: Number(getData.login_limit_time),
                    pwdValidDay: Number(getData.password_valid_days),
                    hoaRangeType: getData.hoa_range_type === '1' ? 'SUBNET MASK' :
                                    getData.hoa_range_type === '2' ? 'PREFIX LENGTH' :
                                    getData.hoa_range_type === '3' ? 'IP RANGE' :
                                    getData.hoa_range_type === '4' ? 'IP QUANTITY' : '',
                    hoaPrvRangeType: '',
                    hoaStart: getData.hoa_range_start,
                    hoaEnd: getData.hoa_range_end,
                    hoaOptionValue: getData.hoa_range_option_value,
                    buaRangeType: getData.bua_range_type === '1' ? 'SUBNET MASK' :
                                    getData.bua_range_type === '2' ? 'PREFIX LENGTH' :
                                    getData.bua_range_type === '3' ? 'IP RANGE' :
                                    getData.bua_range_type === '4' ? 'IP QUANTITY' : '',
                    buaPrvRangeType: '',
                    buaStart: getData.bua_range_start,
                    buaEnd: getData.bua_range_end,
                    buaOptionValue: getData.bua_range_option_value
                },
                sgw: {
                    keepAliveNum: Number(getData.sgw_keep_alive_try_count),
                    keepAliveInterval: Number(getData.sgw_keep_alive_time_interval),
                    tunnelCreateTrafficLimit: Number(getData.sgw_tunnel_create_traffic_limit),
                    usePmtud: getData.sgw_pmtud_use === '1',
                    tunnelSyncIntervalOrg: Number(getData.sgw_tunnel_sync_interval),
                    tunnelSyncInterval: getData.sgw_tunnel_sync_interval !== '0' && getData.sgw_tunnel_sync_interval !== '65535' ? 
                                        Number(getData.sgw_tunnel_sync_interval) : null,
                    tunnelSyncOpt: getData.sgw_tunnel_sync_interval === '0' ? '미사용' :
                                    getData.sgw_tunnel_sync_interval === '65535' ? '자동' : '설정'
                },
                device: {
                    keepAliveNum: Number(getData.device_keep_alive_try_count),
                    keepAliveInterval: Number(getData.device_keep_alive_time_interval),
                    monitorTunnelNum: Number(getData.device_bind_update_try_count),
                    monitorTunnelInterval: Number(getData.device_bind_update_time_interval),
                    useStateFile: getData.device_status_file_write_use === 'Y',
                    saveStateFileInterval: Number(getData.device_status_file_write_interval),
                    saveStateFilePath: getData.device_status_file_write_path,
                    monitorChildDevice: getData.idevice_monitoring_use === 'Y',
                    monitorChildDeviceInterval: Number(getData.idevice_monitoring_interval),
                    dekExpirePeriod: Number(getData.dek_expire_period),
                    dekRefreshMargin: Number(getData.dek_refresh_margin),
                    iotLocator: Number(getData.location_determinant_mode) || 1
                },
                dashboard: {
                    Duration: Number(getData.dashboard_monitoring_interval),
                    logDuration: Number(getData.log_monitoring_interval),
                    logServerIp: getData.manager_host
                },
            };
            newSystemInfo.server.hoaPrvRangeType = newSystemInfo.server.hoaRangeType;
            newSystemInfo.server.buaPrvRangeType = newSystemInfo.server.buaRangeType;
    
            console.log(newSystemInfo);
            setSystemInfo(newSystemInfo);
        }
    }

    const handleRefresh = () => {
        if (value === 4) {
            getSystemLocation();
        } else if (value === 5) {
            getSystemProtocol();
        } else {
            getSystemSetting();
        }
    };

    const buildSendData = () => {
        const sendData = {};

        console.log(systemInfo);
    
        // Build sendData object
        sendData.site_name = systemInfo.server.siteName;
        sendData.use_dtls = systemInfo.server.dtls ? 'Y' : 'N';
        sendData.use_database = systemInfo.server.userAuthentication === 'db' ? 'Y' : 'N';
        sendData.use_ldap = systemInfo.server.userAuthentication === 'ldap' ? 'Y' : 'N';
        sendData.use_radius = systemInfo.server.userAuthentication === 'radius' ? 'Y' : 'N';
        sendData.login_fail_count = String(systemInfo.server.loginFailNum);
        sendData.login_limit_time = String(systemInfo.server.loginBlockInterval);
        sendData.password_valid_days = String(systemInfo.server.pwdValidDay);
    
        if (systemInfo.server.hoaRangeType === 'SUBNET MASK') sendData.hoa_range_type = '1';
        else if (systemInfo.server.hoaRangeType === 'PREFIX LENGTH') sendData.hoa_range_type = '2';
        else if (systemInfo.server.hoaRangeType === 'IP RANGE') sendData.hoa_range_type = '3';
        else if (systemInfo.server.hoaRangeType === 'IP QUANTITY') sendData.hoa_range_type = '4';
        sendData.hoa_range_start = systemInfo.server.hoaStart;
        sendData.hoa_range_end = systemInfo.server.hoaEnd;
        sendData.hoa_range_option_value = systemInfo.server.hoaOptionValue;
    
        if (systemInfo.server.buaRangeType === 'SUBNET MASK') sendData.bua_range_type = '1';
        else if (systemInfo.server.buaRangeType === 'PREFIX LENGTH') sendData.bua_range_type = '2';
        else if (systemInfo.server.buaRangeType === 'IP RANGE') sendData.bua_range_type = '3';
        else if (systemInfo.server.buaRangeType === 'IP QUANTITY') sendData.bua_range_type = '4';
        sendData.bua_range_start = systemInfo.server.buaStart;
        sendData.bua_range_end = systemInfo.server.buaEnd;
        sendData.bua_range_option_value = systemInfo.server.buaOptionValue;
    
        sendData.sgw_keep_alive_try_count = String(systemInfo.sgw.keepAliveNum);
        sendData.sgw_keep_alive_time_interval = String(systemInfo.sgw.keepAliveInterval);
        sendData.sgw_tunnel_create_traffic_limit = String(systemInfo.sgw.tunnelCreateTrafficLimit);
        sendData.sgw_pmtud_use = systemInfo.sgw.usePmtud ? '1' : '0';
    
        ///Tunnel sync interval
        if (systemInfo.sgw.tunnelSyncOpt === '미사용') {
            sendData.sgw_tunnel_sync_interval = '0';
        } else if (systemInfo.sgw.tunnelSyncOpt === '자동') {
          sendData.sgw_tunnel_sync_interval = '65535';
        } else {
          sendData.sgw_tunnel_sync_interval = String(systemInfo.sgw.tunnelSyncInterval);
        }
    
        sendData.device_keep_alive_try_count = String(systemInfo.device.keepAliveNum);
        sendData.device_keep_alive_time_interval = String(systemInfo.device.keepAliveInterval);
        sendData.device_bind_update_try_count = String(systemInfo.device.monitorTunnelNum);
        sendData.device_bind_update_time_interval = String(systemInfo.device.monitorTunnelInterval);
        sendData.device_status_file_write_use = systemInfo.device.useStateFile ? 'Y' : 'N';
        sendData.device_status_file_write_interval = String(systemInfo.device.saveStateFileInterval);
        sendData.device_status_file_write_path = systemInfo.device.saveStateFilePath;
        sendData.idevice_monitoring_use = systemInfo.device.monitorChildDevice ? 'Y' : 'N';
        sendData.idevice_monitoring_interval = String(systemInfo.device.monitorChildDeviceInterval);
        sendData.dek_expire_period = String(systemInfo.device.dekExpirePeriod);
        sendData.dek_refresh_margin = String(systemInfo.device.dekRefreshMargin);
        sendData.location_determinant_mode = systemInfo.device.iotLocator === 1 ? String(1) : String(2);

        sendData.log_monitoring_interval = String(systemInfo.dashboard.logDuration);
        sendData.dashboard_monitoring_interval = String(systemInfo.dashboard.Duration);

        sendData.allow_external_device_reg = 'Y';

        return sendData;
    }

    const handleSave = async () => {
        let cmd;
        let cmdList = [];
        if (value === 4) {
            // locationTag 배열을 API 형식으로 변환 (value가 비어있지 않은 것만)
            const sendData = locationTag
                .filter(tag => tag.value && tag.value.trim() !== '')
                .map(tag => ({
                    Id: originalLocationTagIds.includes(tag.id) ? tag.id : 0,
                    Name: tag.value
                }));
    
            cmd = CvtSysSetCmd.getSysSetLocationTagModifyToBulkCmd(sendData);
            cmdList.push(cmd);
            console.log(cmd);
        } else if (value === 5) {
            const sendData = protocolInfo;

            cmd = CvtSysSetCmd.getSysSetProtocolModifyToBulkCmd(sendData);
            cmdList.push(cmd);
            console.log(cmd);
        } else {
            const sendData = buildSendData();

            cmd = CvtSysSetCmd.getSysSetModifyToBulkCmd(sendData);

            cmd.seq_id = Number(cmdList.length) + 1;
            cmd.category_str = CvtStr.getBulkCategoryToStr(cmd.category);
            cmd.method_str = CvtStr.getBulkMethodToStr(cmd.method);
            cmd.result_str = CvtStr.getBulkProcToStr(cmd.result);
            cmdList.push(cmd);
            console.log(cmd);
        }
        
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const getSystemLocation = async () => {
        let cmd = CvtSysSetCmd.getSysSetLocationTagToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        // API 데이터를 UI 형식으로 변환
        const tagsArray = Array.isArray(ret.data) ? ret.data : [];
        const formattedTags = tagsArray.map((item) => ({
            id: item.Id || Date.now(),
            name: `TAG ${item.Depth}`,
            value: item.Name || ''
        }));
        
        // 기존 데이터의 ID들을 저장
        setOriginalLocationTagIds(formattedTags.map(tag => tag.id));
        setLocationTag(formattedTags);
        setSystemInfo(prevState => ({
            ...prevState,
            location: formattedTags
        }));
    }

    const getSystemProtocol = async () => {
        let cmd = CvtSysSetCmd.getSysSetProtocolTagToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        setProtocolInfo(ret.data);
    }

    const cmdListClose = (shouldShowConfirm = false) => {
        console.log("cmdListClose called with shouldShowConfirm:", shouldShowConfirm);
        setModalBulkCmd(false);
        setCmdData([]);

        if (shouldShowConfirm) {
            setModalConfirm(true);
        }
    }

    const handleSubmit = () => {
        setModalConfirm(false);
    }

    useEffect(() => {
        const allowSetting = getAllowSetting();
        const adminPerm = getUserInfo();
        setUserPerm(allowSetting);
        setAdminPerm(Number(adminPerm.perm));
    }, []);

    useEffect(() => {
        getSystemSetting();
    }, []);

    useEffect(() => {
        if (value === 4) {
            getSystemLocation();
        } else if (value === 5) {
            getSystemProtocol();
        }
    }, [value]);


    return (
        <div style={{padding:'10px', height: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box'}}>
            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                <div>
                    <div style={{fontSize:'25px', fontWeight:'bold', marginLeft:'5px', color:'#42A5F5'}}>시스템 설정</div>
                </div>
                <div>
                {
                userPerm && (
                    <Button 
                        variant="contained" 
                        sx={{ color:'#303F9F', background:'#FFFFFF', '&:hover': { backgroundColor: '#ECEDF5'}, fontSize:'13px', padding:'4px 8px', whiteSpace:'nowrap',}}
                        onClick={onExport}
                    >
                        <GetAppIcon sx={{maxHeight:'50px'}}/>&nbsp;Export
                    </Button>
                )
                }
                </div>
            </div>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '10px', typography: 'body1', boxSizing: 'border-box', minHeight: 0 }}>
                <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                    <StyledTabs
                        value={value}
                        onChange={handleChange}
                        aria-label="styled tabs example"
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            minHeight: 'unset',
                            width: '100%', // 부모 요소의 너비를 100%로 설정
                            overflowX: 'auto', // 가로 스크롤 활성화
                            Height: '100%',
                        }}
                        variant="scrollable" // 스크롤 가능한 탭 설정
                        scrollButtons="auto" // 필요 시 스크롤 버튼 표시
                    >
                        <StyledTab label="서버 설정" />
                        <StyledTab label="SGW 연동 설정" />
                        <StyledTab label="PGW 설정" />
                        <StyledTab label="대시보드 설정" />
                        <StyledTab label="ADDRESS 변환 규칙 설정" />
                        <StyledTab label="프로토콜 설정" />
                    </StyledTabs>
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden', padding: '10px' }}>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            disabled={true}
                            style={{ flex: 1, overflow: 'hidden' }}
                            containerStyle={{ height: '100%' }}
                        >
                            <div style={{overflowX:'hidden', height: '100%'}}
                            >
                                {value === 0 && (
                                    <SystemSettingServer 
                                        serverinfo={systemInfo.server}
                                        setSystemInfo={setSystemInfo} 
                                        userPerm={userPerm}
                                        adminPerm={adminPerm}
                                    />
                                )}
                            </div>
                            <div style={{overflowX:'hidden', height: '100%'}}>
                                {value === 1 && (
                                    <SystemSettingSgw
                                        sgwinfo={systemInfo.sgw}
                                        setSystemInfo={setSystemInfo} 
                                        userPerm={userPerm}
                                        adminPerm={adminPerm} 
                                    />
                                )}
                            </div>
                            <div style={{overflowX:'hidden', height: '100%'}}>
                                {value === 2 && (
                                    <SystemSettingPgw
                                        deviceInfo={systemInfo.device}
                                        setSystemInfo={setSystemInfo} 
                                        userPerm={userPerm}
                                        adminPerm={adminPerm} 
                                    />
                                )}
                            </div>
                            <div style={{overflowX:'hidden', height: '100%'}}>
                                {value === 3 && (
                                    <SystemSettingDashboard 
                                        dashboardInfo={systemInfo.dashboard}
                                        setSystemInfo={setSystemInfo} 
                                        userPerm={userPerm}
                                        adminPerm={adminPerm}
                                    />
                                )}
                            </div>
                            <div style={{overflowX:'hidden', height: '100%'}}>
                                {value === 4 && (
                                    <SystemSettingAddressConvertRule
                                        locationTag={locationTag}
                                        setLocationTag={setLocationTag}
                                        onRefreshLocationTag={getSystemLocation}
                                    />
                                )}
                            </div>
                            <div style={{overflow:'hidden', height: '100%'}}>
                                {value === 5 && (
                                    <SystemSettingProtocol
                                        protocolInfo={protocolInfo}
                                        setProtocolInfo={setProtocolInfo}
                                    />
                                )}
                            </div>
                        </SwipeableViews>
                    </Box>
                </Card>
            </Box>
            {
                value !== 6 && (
                    <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px 10px', flexShrink: 0}}>
                        <Button 
                            variant="contained"
                            sx={{
                                margin:'0px 5px', 
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'40px',
                                height:'28px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            }}
                            onClick={handleRefresh}
                        >
                            조회
                        </Button>
                        {
                            userPerm && (
                                <Button
                                    variant="contained"
                                    sx={{
                                        margin:'0px 5px', 
                                        padding:'4px 8px', 
                                        fontSize:'13px',
                                        minWidth:'40px',
                                        height:'28px',
                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                    }}
                                    //disabled={!(passHoa && passBua && passTunnelSync)}
                                    onClick={handleSave}
                                >
                                    저장
                                </Button>
                            )
                        }
                    </div>
                )
            }
            
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} status={true} />

            <Dialog
                open={modalConfirm}
                aria-labelledby="draggable-dialog-title"
                PaperProps={{
                    sx: {
                    width: 'auto', // 원하는 너비로 설정
                    minWidth: '500px', // 최소 너비 설정
                    maxWidth: 'none', // 기본 maxWidth 제한을 해제
                    height: 'auto', // 원하는 높이로 설정
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'17px', fontWeight:'bold', padding:'4px 16px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center' }}>
                        <ErrorIcon /> &nbsp;&nbsp;안내
                    </div>
                </DialogTitle>
                <DialogContent sx={{padding:'16px', paddingBottom:'0px !important'}}>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '4px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#&nbsp;&nbsp;</div>
                        <div style={{fontSize: '14px', padding: '0px 8px' }}>
                            System Setting이 변경되었습니다.
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'left', alignItems: 'center', padding: '4px 0px' }}>
                        <div style={{fontWeight:'bold'}}>#&nbsp;&nbsp;</div>
                        <div style={{fontSize: '14px', padding: '0px 8px' }}>
                            적용하려면 컨트롤러를 재시작해야합니다.
                        </div>
                    </div>
                </DialogContent>
                <Divider />
                <DialogActions 
                    sx={{
                        display: 'flex',            // Flexbox 사용
                        justifyContent: 'right',   // 가로 가운데 정렬
                        alignItems: 'center',        // 세로 가운데 정렬
                        padding: '10px !important',        // 내부 padding
                        paddingTop: '10px !important',        // 내부 padding
                    }}
                >
                    <Button
                        onClick={handleSubmit}
                        color="primary"
                        variant="contained"
                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
            </DialogActions>
            </Dialog>
        </div>
    );
};

export default SystemSettingControl;