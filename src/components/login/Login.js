import React, { useContext, useState } from 'react';
import {api} from '../../api/Axios';
import { Box, Card, CardContent, CardActions, Button, TextField, IconButton, Typography, Alert, Snackbar } from '@mui/material';
import Grid from '@mui/material/Grid2';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate } from 'react-router-dom';
import { getDigestPassword } from '../../service/Service';
import { loginFailure, loginSuccess } from '../../actions/AuthActions';
import { useDispatch} from 'react-redux';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';

const Login = () => {
    const [userid, setUserid] = useState('');
    const [password, setPassword] = useState('');
    const [isPwdVisible, setIsPwdVisible] = useState(false);
    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const navigate = useNavigate(); // 페이지 이동을 위한 useNavigate 훅
    const dispatch = useDispatch(); // Redux store의 dispatch 함수 사용
    const isDisabled = !password;

    const handleChange = (e) => {
        const { id, value } = e.target;

        if (id === 'userid') {
            setUserid(value);
        } else if (id === 'password') {
            setPassword(value);
        }
    }

    const togglePasswordVisibility = () => {
        setIsPwdVisible(!isPwdVisible);
    };

    const handleSubmit = async (event) => {
        event.preventDefault(); // 기본 이벤트 방지

        if (!userid.trim() || !password.trim()) {
            console.error('Username or password is empty');
            return;
        }

        try {
            const digestPw = await getDigestPassword(password);
            console.log('name:', userid);
            console.log('digestPw:', digestPw);
            console.log(process.env.REACT_APP_API_URL);
    
            const response = await api.post('/api/v1/auth/login', {
                name: userid,
                password: digestPw,
            });
            
            console.log('response:', response);
    
            if (response.data.accessToken) {
                sessionStorage.setItem('access_token', response.data.accessToken);
                sessionStorage.setItem('refresh_token', response.data.refreshToken);
                sessionStorage.setItem('isAutoLogout', JSON.stringify(true)); // 로그인 시 자동 로그아웃 기본 활성화
    
                const claims = JSON.parse(atob(response.data.accessToken.split('.')[1]));
                const user_id = claims.user_id;
                if (user_id) {
                    await getUserInfo(user_id);
                }
                navigate('/dashboard');
                dispatch(loginSuccess(response.data));
                return true;
            }
            return false;
        } catch (error) {
            dispatch(loginFailure(error.toString()));
            showSnackbar(error.response?.data || 'Login Failed', 'error');
            // Swal.fire({
            //     icon: 'error',
            //     text: error.response?.data || 'Login Failed', // 에러 메시지를 title로 표시
            //     timer: 1500,
            // });
        }
    }

    const getUserInfo = async (user_id) => {
        try {
            const response = await api.get(`/api/v1/accounts/admin/${user_id}`);
            if (response.data) {
                const userInfo = response.data['message'];
                if (userInfo !== null) {
                    const userInfo2 = {
                        id: userInfo.admin_id,
                        name: userInfo.admin_name,
                        perm: userInfo.permission,
                    };
                    sessionStorage.setItem('user_info', JSON.stringify(userInfo2));
                }
            } else {
                throw new Error('failed to get user info');
            }
        } catch (error) {
            console.error('Error:', error);
            showSnackbar('유저 정보를 가져오지 못했습니다.', 'error');
        }
    };

    
    
    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#171C61' }}>
            <Grid container justifyContent="center">
                <Grid xs={12} sm={6} md={4}>
                    <Card sx={{display:'flex', justifyContent:'left', alignItems:'center', height:'314px'}}>
                        <CardContent sx={{display:'flex', justifyContent:'left', alignItems:'center', padding:'0px', height:'100%', 
                            paddingBottom: '0px !important', borderRight:'2px solid #CBCBCB',
                                '@media (max-width: 600px)': {
                                display: 'none' // 600px 이하에서 숨기기
                            }
                        }}>
                            <Box textAlign="center" sx={{width:'282px'}}>
                                <img src="./img/logo2.png" alt="logo" width="200px" />
                                <Typography variant="h6" sx={{color:'#3F51B5', fontWeight:'bold'}}>Customer Center</Typography>
                                <Typography variant="subtitle2" sx={{color:'#3F51B5'}}>02-571-1883</Typography>
                                <Typography variant="caption" sx={{color:'#3F51B5'}}>
                                    제품 문의: <a href="mailto:help@aradnetworks.com">help@aradnetworks.com</a>
                                </Typography>
                            </Box>
                        </CardContent>
                        <CardContent sx={{display:'flex', justifyContent:'left', alignItems:'center', padding:'0px', height:'100%', paddingBottom: '0px !important'}}>
                            <Box textAlign="center" sx={{height:'100%'}}>
                                <form onSubmit={handleSubmit} style={{height:'100%', width:'300px'}}>
                                    <CardContent sx={{
                                        //display: 'flex',
                                        //flexDirection: 'column', // 세로로 정렬
                                        //alignItems: 'center', // 가운데 정렬
                                        padding: '24px',
                                        height: '266px !important',
                                    }}>
                                        <div style={{padding:'0px 16px'}}>
                                            <TextField
                                                id='userid'
                                                sx={{
                                                    width: '100%',
                                                    '& .MuiFilledInput-underline:before': {
                                                        borderBottom: 'none', // 기본 밑줄 제거 (focus 전)
                                                    },
                                                    '& .MuiFilledInput-underline:after': {
                                                        borderBottom: 'none', // 기본 밑줄 제거 (focus 후)
                                                    },
                                                }}
                                                autoComplete='off'
                                                label="UserID"
                                                variant="filled"
                                                margin="normal"
                                                value={userid}
                                                onChange={handleChange}
                                            />
                                            <TextField
                                                id='password'
                                                sx={{
                                                    width: '100%',
                                                    '& .MuiFilledInput-underline:before': {
                                                        borderBottom: 'none', // 기본 밑줄 제거 (focus 전)
                                                    },
                                                    '& .MuiFilledInput-underline:after': {
                                                        borderBottom: 'none', // 기본 밑줄 제거 (focus 후)
                                                    },
                                                    // Edge의 기본 비밀번호 표시 아이콘 숨기기
                                                    '& input::-ms-reveal': {
                                                        display: 'none !important',
                                                    },
                                                    '& input::-ms-clear': {
                                                        display: 'none !important',
                                                    },
                                                }}
                                                autoComplete='off'
                                                label="Password"
                                                variant="filled"
                                                type={isPwdVisible ? 'text' : 'password'}
                                                margin="normal"
                                                value={password}
                                                onChange={handleChange}
                                                InputProps={{
                                                    endAdornment: (
                                                    <IconButton onClick={togglePasswordVisibility}>
                                                        {isPwdVisible ? <Visibility /> : <VisibilityOff />}
                                                    </IconButton>
                                                    ),
                                                }}
                                            />
                                        </div>
                                        <CardActions sx={{padding:'8px 16px', cursor: isDisabled ? 'not-allowed' : 'pointer'}}>
                                            <Button
                                                type="submit"
                                                onClick={isDisabled ? null : handleSubmit} // 비활성화 상태일 때 클릭 이벤트 없음
                                                sx={{
                                                    width: '100%',
                                                    height: '51px',
                                                    backgroundColor: isDisabled ? '#4EB9ED' : '#039BE5', // 비활성화일 때 색상 유지
                                                    fontSize: '20px',
                                                    fontWeight: 'bold',
                                                    '&:hover': {
                                                        backgroundColor: isDisabled ? '#4EB9ED' : '#27A8E7', // 비활성화 상태에서는 호버 색상 변경 없음
                                                    },
                                                    cursor: isDisabled ? 'not-allowed' : 'pointer', // 비활성화일 때 금지 커서 표시
                                                    '&.Mui-disabled': {
                                                        backgroundColor: '#4EB9ED', // disabled 상태에서도 배경 색상 유지
                                                        color: 'white', // disabled 상태에서도 텍스트 색상 유지
                                                        cursor: 'not-allowed !important', // 금지 커서 표시
                                                    },
                                                }}
                                                variant="contained"
                                                color="primary"
                                                disabled={isDisabled}
                                            >
                                                Login
                                            </Button>
                                        </CardActions>
                                        <Box textAlign="center">
                                            <Typography variant="body2" sx={{color:'#999999', fontSize:'14px', margin:'0px !important'}}>
                                                Not registered? Create an Account
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </form>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Login;