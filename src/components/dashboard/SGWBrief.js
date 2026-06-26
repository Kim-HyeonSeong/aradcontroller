import React, { useEffect, useMemo, useState } from 'react';
import Modal from '@mui/material/Modal';
import Button from '@mui/material/Button';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import SwipeableViews from 'react-swipeable-views';
import { useTheme } from '@mui/material/styles';
import PropTypes from 'prop-types';
import { api } from '../../api/Axios';
import Grid from '@mui/material/Grid';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import * as CstDef from '../../commons/CstDef';
import * as SelOpt from '../../commons/SelectOption';
import * as Chk from '../../commons/CheckValue';
import { Divider } from '@mui/material';


const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
    ))(({ theme }) => ({
        [`& .${tooltipClasses.arrow}`]: {
        color: theme.palette.common.white,
        },
        [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#3F51B5',
        },
    })
);

function TabPanel(props) {
    const { children, value, index, ...other } = props;
  
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`full-width-tabpanel-${index}`}
            aria-labelledby={`full-width-tab-${index}`}
            {...other}
        >
            {value === index && (
            <Box sx={{ p: '2px' }}>
                <Typography component="div">{children}</Typography>
            </Box>
            )}
        </div>
    );
}

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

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
      top: '36px',
    },
    '& .MuiTabs-indicatorSpan': {
      maxWidth: '30%',
      width: '100%',
      backgroundColor: 'white',
      height:'2px'
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
      textTransform: 'none',
      fontWeight: 450,
      fontSize: theme.typography.pxToRem(14),
      color: '#ACACAC',
      minHeight: '38px', // 탭의 최소 높이 설정
      padding: '8px 16px',
      '&.Mui-selected': {
        color: 'white',
        backgroundColor: '#171C61', // 선택된 탭의 배경색 설정
      },
      '&.Mui-focusVisible': {
        backgroundColor: '#171C61',
      },
    }),
);

const SGWBrief = ({show, onHide, sgwBrief}) => {
    const theme = useTheme();
    const [value, setValue] = useState(0);
    const [SGWBriefData, setSGWBriefData] = useState([]);
    const [SGWAllData, setSGWAllData] = useState([]);
    const [SGWDetailData, setSGWDetailData] = useState([]);
    const [enableBriefValue, setEnableBriefValue] = useState(CstDef.SEL_TOTAL);
    const [sysBriefValue, setSysBriefValue] = useState(CstDef.SEL_TOTAL);
    const [aliveBriefValue, setAliveBriefValue] = useState(CstDef.SEL_TOTAL);


    const style = useMemo(() => ({
        minWidth: 450,
        height: 'auto', // 높이를 자동으로 조정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event, newValue) => {
        setValue(newValue);
        setEnableBriefValue(CstDef.SEL_TOTAL);
        setSysBriefValue(CstDef.SEL_TOTAL);
        setAliveBriefValue(CstDef.SEL_TOTAL);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };

    const handleResetIndex = () => {
        setValue(0);
    };

    const handleButtonClick = () => {
        onHide();
        handleResetIndex();
        setEnableBriefValue(CstDef.SEL_TOTAL);
        setSysBriefValue(CstDef.SEL_TOTAL);
        setAliveBriefValue(CstDef.SEL_TOTAL);
    }

    const handleEnableBrief = (event) => {
        setEnableBriefValue(event.target.value);
    };
    
    const handleStatusBrief = (event) => {
        setSysBriefValue(event.target.value);
    };

    const handleServiceBrief = (event) => {
        setAliveBriefValue(event.target.value);
    };

    //SGW 데이터 가져오기
    const getSGWAllData = async () => {
        try{
            //axios로 SGW 전체 요약 정보 가져오기
            const response = await api.get(`/api/v1/sgw/`);
            console.log("SGW 전체 정보 : ", response.data['message']);
            if(response.data){
                const recvData = response.data['message'];
                if (recvData === null) {
                    setSGWAllData([]);
                } else {
                    setSGWAllData(recvData);
                }
            }
        }
        catch(error){
            console.error("데이터를 불러오는데 실패했습니다.", error);
        }
    }

    const rebuildSGWData = () => {
        let sgwDetailData = [];
    
        // SGWAllData가 배열인지 확인하고, 배열이 아니면 빈 배열로 처리
        if (Array.isArray(SGWAllData)) {
            if (value === 0) { // 'sgw_en' 탭 (활성)
                SGWAllData.forEach((item) => {
                    if (Chk.ChkIsEnable(enableBriefValue)) {
                        if (Chk.ChkIsEnable(item.gtw.enable)) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else if (Chk.ChkIsDisable(enableBriefValue)) {
                        if (!Chk.ChkIsEnable(item.gtw.enable)) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else {
                        sgwDetailData.push(item.gtw);
                    }
                });
            } else if (value === 1) { // 'sgw_con' 탭 (통신)
                SGWAllData.forEach((item) => {
                    if (!Chk.ChkIsEnable(item.gtw.enable)) return;
    
                    if (Chk.ChkIsSysOn(enableBriefValue)) {
                        if (Chk.ChkIsSysOn(item.gtw.alive)) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else if (Chk.ChkIsSysOff(enableBriefValue)) {
                        if (!Chk.ChkIsSysOn(item.gtw.alive)) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else {
                        sgwDetailData.push(item.gtw);
                    }
                });
            } else if (value === 2) { // 'sgw_svc' 탭 (서비스)
                SGWAllData.forEach((item) => {
                    if (!Chk.ChkIsEnable(item.gtw.enable)) return;
    
                    if (Chk.ChkIsAliveUp(enableBriefValue)) {
                        if (item.gtw.sts === 1) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else if (Chk.ChkIsAliveDown(enableBriefValue)) {
                        if (item.gtw.sts === 2) {
                            sgwDetailData.push(item.gtw);
                        }
                    } else {
                        sgwDetailData.push(item.gtw);
                    }
                });
            }
        } else {
            console.warn('SGWAllData is not an array.');
        }
    
        console.log("SGW Detail Data : ", sgwDetailData);
    
        // 필터링된 데이터를 상태로 설정
        setSGWDetailData(sgwDetailData);
    };

    const loadData = async () => {
        await getSGWAllData(); // 데이터를 가져옴
        // rebuildSGWData()는 useEffect에서 SGWAllData가 변경될 때 자동으로 실행
    };
    
    useEffect(() => {
        if (show) {
            setSGWBriefData(sgwBrief); // 부모 컴포넌트로부터 전달받은 데이터를 설정
            loadData(); // 데이터를 로드
        }
    }, [show, sgwBrief]);
    
    // SGWAllData가 변경되면 rebuildSGWData 호출
    useEffect(() => {
        if (SGWAllData.length > 0) {
            rebuildSGWData(); // SGWAllData가 변경되면 필터링된 데이터를 생성
        }
    }, [SGWAllData]);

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
                    borderRadius: '7px'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'left',
                        alignItems: 'center',
                        backgroundColor: '#171C61',
                        color: 'white',
                        borderRadius: '7px 7px 0 0',
                        height: '60px',
                    }}>
                        <div style={{margin:'10px'}}>SGW 단말 통신 현황</div>
                    </div>
                    <div style={{padding:"20px 20px 10px"}}>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                        <StorageOutlinedIcon
                            sx={{
                                color:
                                SGWBriefData?.alive_info?.down_count !== 0
                                    ? '#CE0000' // Critical 상태 (빨간색)
                                    : SGWBriefData?.status_info?.off_count !== 0
                                    ? '#FF6D00' // Major 상태 (주황색)
                                    : '#03C75A', // Normal 상태 (초록색)
                                fontSize: 60,
                            }}
                        />
                            <div style={{fontWeight:'bolder', fontSize:'20px'}}>
                                &nbsp;&nbsp;SGW
                            </div>
                        </div>
                        <div>
                            <Box sx={{ bgcolor: 'background.paper', height: 30, minHeight: 30}}>
                                <StyledTabs
                                    value={value}
                                    onChange={handleChange}
                                    aria-label="styled tabs example"
                                    sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                                >
                                    <StyledTab label="활성" name="sgw_en" sx={{ flexGrow: 1 }} />
                                    <StyledTab label="통신" name="sgw_con" sx={{ flexGrow: 1 }} />
                                    <StyledTab label="서비스" name="sgw_svc" sx={{ flexGrow: 1 }} />
                                </StyledTabs>
                            </Box>
                        </div>
                        <SwipeableViews
                            index={value}
                            onChangeIndex={handleChangeIndex}
                            enableMouseEvents
                            disabled  // 드래그 기능 비활성화
                            style={{ maxWidth: 'auto', paddingTop:'10px' }}
                            containerStyle={{ maxWidth: 'auto' }} // 추가된 부분
                        >
                            <TabPanel value={value} index={0} dir={theme.direction}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                                value={enableBriefValue}
                                                onChange={handleEnableBrief}
                                                displayEmpty
                                                inputProps={{ 'aria-label': 'Without label' }}
                                                sx={{
                                                    padding: '0', // 여기서는 Select 컨트롤의 padding을 0으로 설정
                                                    fontSize: '13px',
                                                    '.MuiSelect-select': { // MUI v5에서 Select 컴포넌트의 input에 해당하는 클래스
                                                        padding: '7px 10px 5px 10px', // 이렇게 설정해도 실제 input 요소의 padding에 영향을 줄 수 없습니다
                                                    }
                                                }}
                                            >
                                                {SelOpt.SelectAllEnableTypeOption.map((option) => (
                                                    <MenuItem
                                                        key={option.value}
                                                        value={option.value}
                                                        disabled={option.disable} // disable 속성을 동적으로 처리
                                                        sx={{ fontSize: '13px' }}
                                                    >
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <StorageOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: 활성
                                        </div>
                                        &nbsp;&nbsp;<StorageOutlinedIcon sx={{color:'gray', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: 비활성
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'360px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:360 }}>
                                        <CardContent  
                                            sx={{padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '360px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left">
                                                    {SGWDetailData
                                                    ?.filter(item => (
                                                        enableBriefValue === 0 || // '전체' 선택 시 모든 item 반환
                                                        (enableBriefValue === 1 && Chk.ChkIsEnable(item.enable)) || // '활성' 선택 시
                                                        (enableBriefValue === 2 && !Chk.ChkIsEnable(item.enable)) // '비활성' 선택 시
                                                    )).map((item, index) => (
                                                        <Grid item key={index} xs={2.5}>
                                                            <CustomTooltip 
                                                                title={`IP :${item.gateway_ip}`} 
                                                                placement="bottom"
                                                                PopperProps={{
                                                                    modifiers: [
                                                                    {
                                                                        name: 'offset',
                                                                        options: {
                                                                        offset: [0, -10], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                                        },
                                                                    },
                                                                    ],
                                                                }}
                                                            >
                                                                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', margin:'5px 5px'}}>
                                                                    <StorageOutlinedIcon sx={{color: Chk.ChkIsEnable(item.enable) ? '#03C75A' : 'gray', fontSize: 25}}/>
                                                                    <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                        {item.gtw_nm}
                                                                    </div>
                                                                </div>
                                                            </CustomTooltip>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabPanel>
                            <TabPanel value={value} index={1} dir={theme.direction}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                                value={sysBriefValue}
                                                onChange={handleStatusBrief}
                                                displayEmpty
                                                inputProps={{ 'aria-label': 'Without label' }}
                                                sx={{
                                                    padding: '0', // 여기서는 Select 컨트롤의 padding을 0으로 설정
                                                    fontSize: '13px',
                                                    '.MuiSelect-select': { // MUI v5에서 Select 컴포넌트의 input에 해당하는 클래스
                                                        padding: '7px 10px 5px 10px', // 이렇게 설정해도 실제 input 요소의 padding에 영향을 줄 수 없습니다
                                                    }
                                                }}
                                            >
                                                {SelOpt.SelectAllSysTypeOption.map((option) => (
                                                    <MenuItem
                                                        key={option.value}
                                                        value={option.value}
                                                        disabled={option.disable} // disable 속성을 동적으로 처리
                                                        sx={{ fontSize: '13px' }}
                                                    >
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <StorageOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: ON
                                        </div>
                                        &nbsp;&nbsp;<StorageOutlinedIcon sx={{color:'#CE0000', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: OFF
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'360px'}}>
                                <Card sx={{ minWidth: 275, minHeight:360 }}>
                                    <CardContent  
                                        sx={{padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '360px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                {SGWDetailData
                                                    ?.filter(item => 
                                                        Chk.ChkIsEnable(item.enable) && ( // 활성 상태일 때만 필터링 조건 적용
                                                            sysBriefValue === 0 || // '전체' 선택 시
                                                            (sysBriefValue === 1 && Chk.ChkIsSysOn(item.alive)) || // '활성' 선택 시
                                                            (sysBriefValue === 2 && !Chk.ChkIsSysOn(item.alive)) // '비활성' 선택 시
                                                        )
                                                    )
                                                    .map((item, index) => (
                                                        <Grid item key={index} xs={2.5}>
                                                            <CustomTooltip 
                                                                title={`IP :${item.gateway_ip}`} 
                                                                placement="bottom"
                                                                PopperProps={{
                                                                    modifiers: [
                                                                        {
                                                                            name: 'offset',
                                                                            options: {
                                                                                offset: [0, -10], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                                            },
                                                                        },
                                                                    ],
                                                                }}
                                                            >
                                                                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', margin:'5px 5px'}}>
                                                                    <StorageOutlinedIcon sx={{color: Chk.ChkIsSysOn(item.alive) ? '#03C75A' : '#CE0000', fontSize: 25}}/>
                                                                    <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                        {item.gtw_nm}
                                                                    </div>
                                                                </div>
                                                            </CustomTooltip>
                                                        </Grid>
                                                    ))
                                                }
                                                </Grid>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabPanel>
                            <TabPanel value={value} index={2} dir={theme.direction}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                                value={aliveBriefValue}
                                                onChange={handleServiceBrief}
                                                displayEmpty
                                                inputProps={{ 'aria-label': 'Without label' }}
                                                sx={{
                                                    padding: '0', // 여기서는 Select 컨트롤의 padding을 0으로 설정
                                                    fontSize: '13px',
                                                    '.MuiSelect-select': { // MUI v5에서 Select 컴포넌트의 input에 해당하는 클래스
                                                        padding: '7px 10px 5px 10px', // 이렇게 설정해도 실제 input 요소의 padding에 영향을 줄 수 없습니다
                                                    }
                                                }}
                                            >
                                                {SelOpt.SelectAllAliveTypeOption.map((option) => (
                                                    <MenuItem
                                                        key={option.value}
                                                        value={option.value}
                                                        disabled={option.disable} // disable 속성을 동적으로 처리
                                                        sx={{ fontSize: '13px' }}
                                                    >
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <StorageOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: UP
                                        </div>
                                        &nbsp;&nbsp;<StorageOutlinedIcon sx={{color:'#FF6D00', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: DOWN
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'360px'}}>
                                <Card sx={{ minWidth: 275, minHeight:360 }}>
                                    <CardContent  
                                        sx={{padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '360px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                {SGWDetailData
                                                    ?.filter(item => 
                                                        Chk.ChkIsEnable(item.enable) && ( // 활성 상태일 때만 필터링 조건 적용
                                                            aliveBriefValue === 0 || // '전체' 선택 시
                                                            (aliveBriefValue === 1 && Chk.ChkIsAliveUp(item.sts)) || // '활성' 선택 시
                                                            (aliveBriefValue === 2 && !Chk.ChkIsAliveUp(item.sts)) // '비활성' 선택 시
                                                        )
                                                    )
                                                    .map((item, index) => (
                                                        <Grid item key={index} xs={2.5}>
                                                            <CustomTooltip 
                                                                title={`IP :${item.gateway_ip}`} 
                                                                placement="bottom"
                                                                PopperProps={{
                                                                    modifiers: [
                                                                        {
                                                                            name: 'offset',
                                                                            options: {
                                                                                offset: [0, -10], // 수평 방향으로는 0, 수직 방향으로는 -10 조정
                                                                            },
                                                                        },
                                                                    ],
                                                                }}
                                                            >
                                                                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', margin:'5px 5px'}}>
                                                                    <StorageOutlinedIcon sx={{color: Chk.ChkIsAliveUp(item.sts) ? '#03C75A' : '#FF6D00', fontSize: 25}}/>
                                                                    <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                        {item.gtw_nm}
                                                                    </div>
                                                                </div>
                                                            </CustomTooltip>
                                                        </Grid>
                                                    ))
                                                }
                                                </Grid>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabPanel>
                        </SwipeableViews>
                        <div style={{paddingTop:'20px'}}>
                            <Divider />
                        </div>
                    </div>
                    <Typography id="modal-modal-description" sx={{ display:'flex', justifyContent:'center', alignItems:'center', paddingBottom:'10px' }}>
                        <Button variant="contained" onClick={handleButtonClick} sx={{backgroundColor:'#171C61', '&:hover': { backgroundColor: '#2B3980'}}}>확인</Button>
                    </Typography>
                </div>
            </Box>
        </Modal>
    );
};

export default SGWBrief;