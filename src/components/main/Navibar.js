import { Box, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Collapse from '@mui/material/Collapse';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import ShareIcon from '@mui/icons-material/Share';
import ComputerOutlinedIcon from '@mui/icons-material/ComputerOutlined';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import HomeIcon from '@mui/icons-material/Home';
import PolicyIcon from '@mui/icons-material/Policy';
import PeopleIcon from '@mui/icons-material/People';
import PreviewIcon from '@mui/icons-material/Preview';
import SettingsIcon from '@mui/icons-material/Settings';
import HandymanIcon from '@mui/icons-material/Handyman';
import ArticleIcon from '@mui/icons-material/Article';
import HelpIcon from '@mui/icons-material/Help';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { getUserInfo } from '../../service/Service';
import { Link } from 'react-router-dom';


const Navibar = ({ isPinned, togglePinned }) => {
    const [userPerm, setUserPerm] = useState(null);

    const [SGWopen, setSGWOpen] = useState(false);
    const [prevSGWOpen, setPrevSGWOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [VNopen, setVNOpen] = useState(false);
    const [prevVNopen, setPrevVNopen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [PGWopen, setPGWOpen] = useState(false);
    const [prevPGWOpen, setPrevPGWOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [Policyopen, setPolicyOpen] = useState(false);
    const [prevPolicyOpen, setPrevPolicyOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [Accountopen, setAccountOpen] = useState(false);
    const [prevAccountOpen, setPrevAccountOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [Logopen, setLogOpen] = useState(false);
    const [prevLogOpen, setPrevLogOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [Settingopen, setSettingOpen] = useState(false);
    const [prevSettingOpen, setPrevSettingOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [GaetongOpen, setGaetongOpen] = useState(false);
    const [prevGaetongOpen, setPrevGaetongOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const [TopologyOpen, setTopologyOpen] = useState(false);
    const [prevTopologyOpen, setPrevTopologyOpen] =  useState(false); // 하위 메뉴가 마지막으로 열렸던 상태 저장

    const handleClickSGW = () => {
      setSGWOpen(!SGWopen);
      setPrevSGWOpen(!SGWopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    };

    const handleClickVN = () => {
        setVNOpen(!VNopen);
        setPrevVNopen(!VNopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    };

    const handleClickPGW = () => {
        setPGWOpen(!PGWopen);
        setPrevPGWOpen(!PGWopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    };

    const handleClickPolicy = () => {
        setPolicyOpen(!Policyopen);
        setPrevPolicyOpen(!Policyopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    };

    const handleClickAccount = () => {
        setAccountOpen(!Accountopen);
        setPrevAccountOpen(!Accountopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    }

    const handleClickLog = () => {
        setLogOpen(!Logopen);
        setPrevLogOpen(!Logopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    }

    const handleClickSetting = () => {
        setSettingOpen(!Settingopen);
        setPrevSettingOpen(!Settingopen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    }

    const handleClickGaetong = () => {
        setGaetongOpen(!GaetongOpen);
        setPrevGaetongOpen(!GaetongOpen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    }

    const handleClickTopology = () => {
        setTopologyOpen(!TopologyOpen);
        setPrevTopologyOpen(!TopologyOpen); // 하위 메뉴 상태 변경 시, 마지막 상태 업데이트
    }

    useEffect(() => {
        const userInfo = getUserInfo();
        if (userInfo) {
            setUserPerm(userInfo.perm);
        }
    }, []);

    return (
        <Box sx={{ width: 300, height: '100%', display: 'flex', flexDirection: 'column' }} role="presentation"
            onMouseEnter={() => {
                if (isPinned) return;
                setSGWOpen(prevSGWOpen)
                setVNOpen(prevVNopen)
                setPGWOpen(prevPGWOpen)
                setPolicyOpen(prevPolicyOpen)
                setAccountOpen(prevAccountOpen)
                setLogOpen(prevLogOpen)
                setSettingOpen(prevSettingOpen)
                setGaetongOpen(prevGaetongOpen)
                setTopologyOpen(prevTopologyOpen)
            }} // 마우스 올릴 때 마지막 하위 메뉴 상태 복원
            onMouseLeave={() => {
                if (isPinned) return; // 핀 고정 시 메뉴 닫지 않음
                setPrevSGWOpen(SGWopen); // 마우스 벗어날 때 현재 상태 저장 후 닫기
                setSGWOpen(false);
                setPrevVNopen(VNopen);
                setVNOpen(false);
                setPrevPGWOpen(PGWopen);
                setPGWOpen(false);
                setPrevPolicyOpen(Policyopen);
                setPolicyOpen(false);
                setPrevAccountOpen(Accountopen);
                setAccountOpen(false);
                setPrevLogOpen(Logopen);
                setLogOpen(false);
                setPrevSettingOpen(Settingopen);
                setSettingOpen(false);
                setPrevGaetongOpen(GaetongOpen);
                setGaetongOpen(false);
                setPrevTopologyOpen(TopologyOpen);
                setTopologyOpen(false);
            }}
        >
            <List sx={{ flex: 1, overflowY: 'auto' }}>
                <ListItemButton component={Link} to="/dashboard">
                    <ListItemIcon>
                        <HomeIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Home" primaryTypographyProps={{ fontSize: '14px' }}/>
                </ListItemButton>
                <ListItemButton onClick={handleClickSGW}>
                    <ListItemIcon>
                    <StorageOutlinedIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="SGWs" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {SGWopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={SGWopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/sgw/manage">
                            <ListItemText primary="SGW 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        {userPerm === 1 && (
                            <>
                                <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/sgw/setting">
                                    <ListItemText primary="SGW 설정" primaryTypographyProps={{ fontSize: '14px' }}/>
                                </ListItemButton>
                                <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/sgw/lookup">
                                    <ListItemText primary="SGW 찾기" primaryTypographyProps={{ fontSize: '14px' }}/>
                                </ListItemButton>
                            </>
                        )}
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickVN}>
                    <ListItemIcon>
                    <ShareIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="가상 네트워크(VN)" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {VNopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={VNopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/virtual_network/vn">
                            <ListItemText primary="가상 네트워크(VN) 관리" primaryTypographyProps={{ fontSize: '14px' }} />
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/virtual_network/snw">
                            <ListItemText primary="서비스 네트워크(SNW) 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/virtual_network/tunnel">
                            <ListItemText primary="터널 상태 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickPGW}>
                    <ListItemIcon>
                    <ComputerOutlinedIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="PGWs" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {PGWopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={PGWopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/list">
                            <ListItemText primary="PGW 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        {
                            (userPerm === 1 || userPerm === 2) && (
                                <>
                                    <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/firmware">
                                        <ListItemText primary="PGW 펌웨어 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItemButton>
                                    <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/monitor">
                                        <ListItemText primary="PGW 상태 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItemButton>
                                    <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/setting">
                                        <ListItemText primary="PGW 설정 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItemButton>
                                    <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/bsm">
                                        <ListItemText primary="IoT Device 유효성 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItemButton>
                                    <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/pgw/mac_filter">
                                        <ListItemText primary="IoT Device MAC Filter관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                    </ListItemButton>
                                </>
                            )
                        }
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickPolicy}>
                    <ListItemIcon>
                        <PolicyIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Policy" primaryTypographyProps={{ fontSize: '14px' }} />
                    {Policyopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={Policyopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/policy/groups">
                            <ListItemText primary="정책그룹 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/policy/items">
                            <ListItemText primary="정책 관리"primaryTypographyProps={{ fontSize: '14px' }} />
                        </ListItemButton>
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickAccount}>
                    <ListItemIcon>
                        <PeopleIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Accounts" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {Accountopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={Accountopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {userPerm === 1 && (
                            <>
                                <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/accounts/admin">
                                    <ListItemText primary="WEB 계정 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                                </ListItemButton>
                            </>
                        )}
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/accounts/users">
                            <ListItemText primary="PGW 인증 관리" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickLog}>
                    <ListItemIcon>
                        <PreviewIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="이력" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {Logopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={Logopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/history/user">
                            <ListItemText primary="사용자 단말/이력" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/history/svcpolicy">
                            <ListItemText primary="서비스 정책 이력" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/history/log">
                            <ListItemText primary="비인가 접속 로그" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/history/admin">
                            <ListItemText primary="관리자 작업 이력" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickSetting}>
                    <ListItemIcon>
                        <SettingsIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Setting" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {Settingopen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={Settingopen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/settings/security">
                            <ListItemText primary="Data Security" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px'  }} component={Link} to="/settings/system">
                            <ListItemText primary="시스템 설정" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                        {
                            (userPerm === 1 || userPerm === 2) && (
                            <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/settings/backup">
                                    <ListItemText primary="설정 백업" primaryTypographyProps={{ fontSize: '14px' }}/>
                            </ListItemButton>
                            )
                        }
                        <List component="div" disablePadding>
                            <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/settings/network">
                                <ListItemText primary="Network" primaryTypographyProps={{ fontSize: '14px' }}/>
                            </ListItemButton>
                        </List>
                    </List>
                </Collapse>
                <ListItemButton onClick={handleClickGaetong}>
                    <ListItemIcon>
                        <HandymanIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="개통" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {GaetongOpen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={GaetongOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/gaetong/iot_scan">
                            <ListItemText primary="IoT Device Scan" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/gaetong/import(bulk)">
                            <ListItemText primary="Import(Bulk)" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/gaetong/setup(bulk)">
                            <ListItemText primary="Setup(Bulk)" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                    {/* <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4, pt:'4px', pb:'4px' }} component={Link} to="/gaetong/auto_configuration">
                            <ListItemText primary="Auto Configuration" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List> */}
                </Collapse>
                <ListItemButton component={Link} to="/report">
                    <ListItemIcon>
                        <ArticleIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Report" primaryTypographyProps={{ fontSize: '14px' }}/>
                </ListItemButton>
                <ListItemButton component={Link} to="/help/sitemap">
                    <ListItemIcon>
                        <HelpIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Sitemap" primaryTypographyProps={{ fontSize: '14px' }}/>
                </ListItemButton>
                {/* <ListItemButton onClick={handleClickTopology}>
                    <ListItemIcon>
                        <HubIcon sx={{color:'black', fontSize:'25px'}}/>
                    </ListItemIcon>
                    <ListItemText primary="Topology" primaryTypographyProps={{ fontSize: '14px' }}/>
                    {TopologyOpen ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
                <Collapse in={TopologyOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        <ListItemButton sx={{ pl: 4 }} component={Link} to="/topology/test">
                            <ListItemIcon>
                                <DeviceHubIcon sx={{color:'black', fontSize:'25px'}}/>
                            </ListItemIcon>
                            <ListItemText primary="토폴로지" primaryTypographyProps={{ fontSize: '14px' }}/>
                        </ListItemButton>
                    </List>
                </Collapse> */}
            </List>
            {/* 핀 버튼 - 하단 우측 고정 */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 8px', borderTop: '1px solid #e0e0e0' }}>
                <Tooltip title={isPinned ? '메뉴 고정 해제' : '메뉴 고정'} placement="right">
                    <IconButton onClick={togglePinned} size="small" sx={{ padding: '4px' }}>
                        {isPinned ? (
                            <PushPinIcon sx={{ fontSize: '20px', color: '#171C61' }} />
                        ) : (
                            <PushPinOutlinedIcon sx={{ fontSize: '20px', color: '#888' }} />
                        )}
                    </IconButton>
                </Tooltip>
            </Box>
        </Box>
    );
};

export default Navibar;