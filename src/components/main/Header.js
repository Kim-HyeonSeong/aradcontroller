import { Box, Button, IconButton,  Menu, MenuItem, Toolbar, Typography, useTheme } from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import React, { useEffect, useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useNavigate } from 'react-router-dom';
import * as Services from '../../service/Service';
import * as CvtSysSet from '../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';
import * as CstDef from '../../../src/commons/CstDef';
import { api } from '../../api/Axios';
import EditAdmin from '../accounts/admin/EditAdmin';
import SetAdminAccount from '../accounts/admin/SetAdminAccount';
import ChgPwAdminAccount from '../accounts/admin/ChgPwAdminAccount';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';

const API_URL = '/api/v1/accounts';

const Header = ({ onMenuClick }) => {
    const [userID, setUserID] = useState(''); // 사용자 이름
    const [userName, setUserName] = useState(''); // 사용자 이름
    const [userPerm, setUserPerm] = useState(0); // 사용자 권한
    const [userData, setUserData] = useState({}); // 사용자 정보
    const [siteName, setSiteName] = useState(''); // 사이트 이름
    const [changeDay, setChangeDay] = useState('');
    const [modalUpdateUser, setModalUpdateUser] = useState(false); // 사용자 정보 수정 모달 상태
    const [modalUpdatePW, setModalUpdatePW] = useState(false); // 사용자 비밀번호 수정 모달 상태
    const [modalChgPW, setModalChgPW] = useState(false); // 사용자 비밀번호 변경 모달 상태
    const [EditStatus, setEditStatus] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const open = Boolean(anchorEl);

    const navigate = useNavigate(); // 페이지 이동을 위한 useNavigate 훅
    const theme = useTheme();

    const getUserData = async (user) => {
        api.get(API_URL+'/admin/'+user)
        .then((response) => {
            if (response.data) {
                var recvData = response.data.message;
                setUserData(recvData);
                //console.log(recvData);
                if (recvData.dft_password === 'Y') {
                    setModalUpdatePW(true);
                } else if (recvData.change_password_date) {
                    const changePasswordDate = new Date(recvData.change_password_date);
                    const currentDate = new Date();

                    // 연, 월, 일만 비교할 수 있도록 밀리초 제거
                    const changeDateOnly = new Date(changePasswordDate.getFullYear(), changePasswordDate.getMonth(), changePasswordDate.getDate());
                    const currentDateOnly = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());

                    // 날짜 차이를 일 단위로 계산
                    const diffTime = Math.abs(currentDateOnly - changeDateOnly); // 두 날짜의 차이 (밀리초 단위)
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // 밀리초 -> 일수로 변환

                    if (diffDays >= Number(changeDay)) {
                        setModalChgPW(true);
                    }
                }
            }
        })
        .catch((error) => {
            console.error('Error:', error);
        });
    }

    const getSiteName = async () => {
        let cmd = CvtSysSet.getSysSetShowSiteNameToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setSiteName(ret.data);
            //console.log(ret.data);
        }
    }

    const getPwdChangeDay = async () => {
        let cmd = CvtSysSet.getSysSetShowToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        if (ret.data) {
            setChangeDay(ret.data.password_valid_days);
        }
    }

    
    useEffect(() => {
        const userInfo = Services.getUserInfo();

        if (userInfo) {
            setUserID(Services.getUserId());
            setUserName(Services.getUserName());

            // perm 값은 isAdmin으로 체크하거나, userInfo에서 바로 가져올 수 있음
            setUserPerm(userInfo.perm);
        }
    }, []);

    useEffect(() => {
        if (userID) {
            getSiteName();
            getPwdChangeDay();
        }
    }, [userID]);

    // changeDay가 준비되면 userID로 사용자 정보 조회
    useEffect(() => {
        if (userID && changeDay) {
            getUserData(userID);
        }
    }, [userID, changeDay]);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleUpdateUser = () => {
        setEditStatus(true);
        setModalUpdateUser(true);
    }

    const handleClose = () => {
        setAnchorEl(null);
    };

    const logout = () => {
        const id = userID;
        api.post(`/api/v1/auth/logout/${String(id)}`)
        .then((response) => {
            if (response.data) {
            console.log(response.data);
            sessionStorage.clear(); // 로컬 스토리지 클리어
            // 로그아웃 후 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
            }
        })
        .catch((error) => {
            console.log(error);
            sessionStorage.clear(); // 실패 시에도 로컬 스토리지 클리어
            // 오류 처리 또는 리다이렉트 등의 추가 동작 필요 시 여기에 추가
            navigate('/login');
        });
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <MuiAppBar position="static" sx={{minHeight:'54px', backgroundColor:'#171C61'}}>
                <Toolbar sx={{minHeight:'54px !important', padding:'0px 12px !important'}}>
                    <IconButton
                        size="large"
                        edge="start"
                        color="inherit"
                        aria-label="menu"
                        sx={{ mr: 1, paddingLeft:'16px'}}
                        onClick={onMenuClick}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography
                        variant="h6"
                        component="div"
                        sx={{
                            flexGrow: 1,
                            display: 'flex', // Flexbox 사용
                            alignItems: 'center', // 세로 가운데 정렬
                            flexWrap: 'nowrap', // 줄바꿈 방지
                            overflow: 'hidden', // 컨텐츠가 넘칠 때 숨김
                            whiteSpace: 'nowrap', // 텍스트 줄바꿈 방지
                            textOverflow: 'ellipsis', // 텍스트가 넘칠 때 '...'으로 표시
                        }}
                    >
                        <img src="./img/logo3.png" alt="logo" style={{ height: '40px', marginRight: '8px' }} />
                        <div>ARAD Controller</div>
                        {
                            siteName ? (
                                <div style={{fontSize:'16px'}}>&nbsp;|&nbsp;{siteName}</div>
                            ) : (null)
                        }
                    </Typography>
                    <Button
                        variant="h6"
                        component="div"
                        sx={{
                            display: 'flex', // Flexbox 사용
                            alignItems: 'center', // 세로 가운데 정렬
                            textTransform: 'none', // 텍스트 변환 방지
                            height: '100% !important', // 높이 100%
                            minHeight: '54px !important', // minHeight 설정
                            padding:'8px 16px',
                            ":hover": {
                                backgroundColor: 'rgba(255, 255, 255, 0.1)', // 마우스 호버 시 배경색 변경
                            }
                        }}
                        onClick={handleClick}
                    >
                        <PersonIcon sx={{fontSize:'30px', paddingRight:'16px'}}/>
                        <Typography
                            color="inherit"
                            sx={{
                                textTransform: 'none', // 버튼 텍스트 변환 방지
                                padding: '6px 8px', // 내부 여백 제거
                                fontSize: '0.875rem', // 폰트 크기 조정
                            }}
                        >{userName}</Typography>
                        <ArrowDropDownIcon sx={{fontSize:'25px', paddingLeft:'8px'}}/>
                    </Button>
                    <Menu
                        id="basic-menu"
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                        MenuListProps={{
                        'aria-labelledby': 'basic-button',
                        }}
                        sx={{
                            '& .MuiPaper-root': {
                              width: anchorEl ? anchorEl.clientWidth : 'auto', // Button의 너비에 맞춤
                            }
                        }}
                    >
                        {userPerm !== 1 ? (
                            <MenuItem onClick={handleUpdateUser} sx={{ fontSize: '15px' }}>
                                정보수정
                            </MenuItem>
                        ) : null}
                        <MenuItem onClick={logout} sx={{fontSize:'15px'}}>Logout</MenuItem>
                        <EditAdmin show={modalUpdateUser} onHide={() => setModalUpdateUser(false)} userName={setUserName} editStatus={EditStatus} selectedAdminData={userData}/>
                    </Menu>
                </Toolbar>
            </MuiAppBar>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <SetAdminAccount show={modalUpdatePW} onHide={() => setModalUpdatePW(false)} userData={userData} />
            <ChgPwAdminAccount show={modalChgPW} onHide={() => setModalChgPW(false)} userData={userData} changeDay={changeDay}/>
        </Box>
    );
};

export default Header;