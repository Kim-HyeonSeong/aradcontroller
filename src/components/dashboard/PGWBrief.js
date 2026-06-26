import React, { useContext, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import { Button, Divider, useTheme } from '@mui/material';
import ComputerOutlinedIcon from '@mui/icons-material/ComputerOutlined';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import SwipeableViews from 'react-swipeable-views';
import PropTypes from 'prop-types';
import Grid from '@mui/material/Grid';
import { api } from '../../api/Axios';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import { ProgressContext } from '../../actions/ProgressAlert';
import * as CstDef from '../../commons/CstDef';
import * as SelOpt from '../../commons/SelectOption';
import * as Chk from '../../commons/CheckValue';

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} />
  ))(({ theme }) => ({
    [`& .${tooltipClasses.arrow}`]: {
      color: theme.palette.common.white,
    },
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: '#3F51B5',
    },
}));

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


const PGWBrief = ({show, onHide, pgwBrief}) => {
    const [value, setValue] = useState(0);
    const theme = useTheme();
    const [PGWAllData, setPGWAllData] = useState([]);
    const [PGWBriefData, setPGWBriefData] = useState([]);
    const [enableBriefValue, setEnableBriefValue] = useState(CstDef.SEL_TOTAL);
    const [statusBriefValue, setStatusBriefValue] = useState(CstDef.SEL_TOTAL);
    const [aliveBriefValue, setAliveBriefValue] = useState(CstDef.SEL_TOTAL);
    const [tunnelBriefValue, setTunnelBriefValue] = useState(CstDef.SEL_TOTAL);
    const [deviceBriefValue, setDeviceBriefValue] = useState(CstDef.SEL_TOTAL);
    const [PGWDetailData, setPGWDetailData] = useState([]);

    const { showProgress, hideProgress } = useContext(ProgressContext);

    const style = useMemo(() => ({
        minWidth: 600,
        height: 'auto', // 높이를 자동으로 조정
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handleChange = (event, newValue) => {
        setValue(newValue);
        setEnableBriefValue(CstDef.SEL_TOTAL);
        setStatusBriefValue(CstDef.SEL_TOTAL);
        setAliveBriefValue(CstDef.SEL_TOTAL);
        setTunnelBriefValue(CstDef.SEL_TOTAL);
        setDeviceBriefValue(CstDef.SEL_TOTAL);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };
    
    const handleEnableBrief = (event) => {
        setEnableBriefValue(event.target.value);
    };

    const handleStatusBrief = (event) => {
        setStatusBriefValue(event.target.value);
    };

    const handleAliveBrief = (event) => {
        setAliveBriefValue(event.target.value);
    };

    const handleTunnelBrief = (event) => {
        setTunnelBriefValue(event.target.value);
    };
    
    const handleDeviceBrief = (event) => {
        setDeviceBriefValue(event.target.value);
    };

    const handleButtonClick = () => {
        onHide();
        setValue(0);
        setPGWDetailData([]);
        setEnableBriefValue(CstDef.SEL_TOTAL);
        setAliveBriefValue(CstDef.SEL_TOTAL);
        setStatusBriefValue(CstDef.SEL_TOTAL);
        setTunnelBriefValue(CstDef.SEL_TOTAL);
        setDeviceBriefValue(CstDef.SEL_TOTAL);
    }


    //PGW 전체 데이터 가져오기
    const getPGWAllData = async () => {
        try{
            //axios로 PGW 전체 요약 정보 가져오기
            const response = await api.get(`/api/v1/device/`);
            console.log("PGW 전체 정보 : ", response.data);
            if(response.data){
                const recvData = response.data['message'];
                if (recvData === null) {
                    setPGWAllData([]);
                } else {
                    setPGWAllData(recvData);
                }
            }
        }
        catch(error){
            console.error("데이터를 불러오는데 실패했습니다.", error);
        }
    }

    const loadData = async () => {
        await getPGWAllData(); // 데이터를 가져옴
        // rebuildSGWData()는 useEffect에서 PGWAllData가 변경될 때 자동으로 실행
    };

    const rebuildPGWData = (val) => {
        let pgwDetailData = [];
    
        // PGWAllData가 배열인지 확인하고, 배열이 아니면 빈 배열로 처리
        if (Array.isArray(PGWAllData)) {
            if (val === 0) { // 'sgw_en' 탭 (활성)
                PGWAllData.forEach((item) => {
                    if (Chk.ChkIsEnable(enableBriefValue)) {
                        if (Chk.ChkIsEnable(item.enable)) {
                            pgwDetailData.push(item);
                        }
                    } else if (Chk.ChkIsDisable(enableBriefValue)) {
                        if (!Chk.ChkIsEnable(item.enable)) {
                            pgwDetailData.push(item);
                        }
                    } else {
                        pgwDetailData.push(item);
                    }
                });
            } else if (val === 1) { // 'sgw_con' 탭 (통신)
                PGWAllData.forEach((item) => {
                    if (!Chk.ChkIsEnable(item.enable)) return;
    
                    if (Chk.ChkIsSysOn(statusBriefValue)) {
                        if (Chk.ChkIsSysOn(item.alive)) {
                            pgwDetailData.push(item);
                        }
                    } else if (Chk.ChkIsSysOff(statusBriefValue)) {
                        if (!Chk.ChkIsSysOn(item.alive)) {
                            pgwDetailData.push(item);
                        }
                    } else {
                        pgwDetailData.push(item);
                    }
                });
            } else if (val === 2) { // 'sgw_svc' 탭 (서비스)
                PGWAllData.forEach((item) => {
                    if (!Chk.ChkIsEnable(item.enable)) return;
    
                    if (Chk.ChkIsAliveUp(aliveBriefValue)) {
                        if (item.sys_sts === 1) {
                            pgwDetailData.push(item);
                        }
                    } else if (Chk.ChkIsAliveDown(aliveBriefValue)) {
                        if (item.sys_sts === 2) {
                            pgwDetailData.push(item);
                        }
                    } else {
                        pgwDetailData.push(item);
                    }
                });
            }
            else if (val === 3) { // 'pgw_dvc' 탭 (디바이스)
                PGWAllData.forEach(item => {
                    // 'idevice_list'가 존재하고 길이가 있을 때만 처리
                    if (item.idevice_list && item.idevice_list.length) {
                        item.idevice_list.forEach(child => {
                            // 자식이 활성화되지 않았으면 continue
                            if (!Chk.ChkIsEnable(child.enable)) return;
            
                            // IotAlive 상태일 때
                            if (Chk.ChkIsIotAlive(deviceBriefValue)) {
                                if (Chk.ChkIsEnable(item.enable) && 
                                    Chk.ChkIsSysOn(item.sys_sts) && 
                                    Chk.ChkIsIotMon(child.monitoring) && 
                                    Chk.ChkIsIotAlive(child.alive)) {
                                        pgwDetailData.push({
                                            dvc_id: item.dvc_id,
                                            dvc_nm: item.dvc_nm,
                                            dvc_coa: item.dvc_coa,
                                            child_nm: child.name,
                                            child_ip: child.ip,
                                            status: 1, // alive 상태
                                        });
                                }
                            }
                            // IotDead 상태일 때
                            else if (Chk.ChkIsIotDead(deviceBriefValue)) {
                                if (Chk.ChkIsEnable(item.enable) && 
                                    Chk.ChkIsSysOn(item.sys_sts) && 
                                    Chk.ChkIsIotMon(child.monitoring) && 
                                    !Chk.ChkIsIotAlive(child.alive)) {
                                        pgwDetailData.push({
                                            dvc_id: item.dvc_id,
                                            dvc_nm: item.dvc_nm,
                                            dvc_coa: item.dvc_coa,
                                            child_nm: child.name,
                                            child_ip: child.ip,
                                            status: 2, // dead 상태
                                        });
                                }
                            }
                            // IotSelNoMON 상태일 때
                            else if (Chk.ChkIsIotSelNoMON(deviceBriefValue)) {
                                if (!Chk.ChkIsIotMon(child.monitoring)) {
                                    pgwDetailData.push({
                                        dvc_id: item.dvc_id,
                                        dvc_nm: item.dvc_nm,
                                        dvc_coa: item.dvc_coa,
                                        child_nm: child.name,
                                        child_ip: child.ip,
                                        status: 0, // monitoring 하지 않음
                                    });
                                }
                            }
                            // 그 외의 경우
                            else {
                                let status = 0;
                                if (!Chk.ChkIsEnable(item.enable)) return;
            
                                if (Chk.ChkIsIotMon(child.monitoring) && Chk.ChkIsIotAlive(child.alive)) {
                                    status = 1;
                                } else if (Chk.ChkIsIotMon(child.monitoring) && !Chk.ChkIsIotAlive(child.alive)) {
                                    status = 2;
                                } else {
                                    status = 0;
                                }
            
                                if (!Chk.ChkIsSysOn(item.sys_sts) && Chk.ChkIsIotMon(child.monitoring)) return;
            
                                pgwDetailData.push({
                                    dvc_id: item.dvc_id,
                                    dvc_nm: item.dvc_nm,
                                    dvc_coa: item.dvc_coa,
                                    child_nm: child.name,
                                    child_ip: child.ip,
                                    status: status,
                                });
                            }
                        });
                    }
                });
            } else {
                console.warn('PGWAllData is not an array.');
            }
        }
    
        console.log("PGW Detail Data : ", pgwDetailData);
    
        // 필터링된 데이터를 상태로 설정
        setPGWDetailData(pgwDetailData);
    };
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        if (show) {
            showProgress('circular', 'PGW 상태 로딩중...');
            setPGWBriefData(pgwBrief); // 부모 컴포넌트로부터 전달받은 데이터를 설정
            // Progress를 잠시 띄운 후, hideProgress가 완료되면 데이터를 가져오는 함수
            const fetchDataAfterProgress = async () => {
                setTimeout(() => {
                    hideProgress(); // Progress를 숨김
                    setTimeout(async () => {
                        await loadData(); // Progress가 사라진 후에 데이터를 로드
                    }); // hideProgress가 완료된 후 500ms 딜레이 후 데이터 로드
                }, 1000); // Progress가 1초 동안 표시됨
            };
            
            fetchDataAfterProgress(); // 비동기 함수 호출
        }
    }, [show]);

    useEffect(() => {
        if (PGWAllData.length > 0) {
            rebuildPGWData(value); // SGWAllData가 변경되면 필터링된 데이터를 생성
        }
    }, [PGWAllData, value]);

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
                        <div style={{margin:'10px', marginLeft:'15px'}}>PGW 현황</div>
                    </div>
                    <div style={{padding:"20px 20px 10px"}}>
                        <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                            <ComputerOutlinedIcon
                                sx={{
                                    color:
                                        PGWBriefData?.status_info?.off_count !== 0
                                            ? '#CE0000' // 'alarm_crit'에 해당하는 색상
                                            : PGWBriefData?.alive_info?.down_count !== 0
                                            ? '#FFAA00' // 'alarm_major'에 해당하는 색상
                                            : PGWBriefData?.tunnel_info?.down_count !== 0
                                            ? '#FFAA00' // 'alarm_major'에 해당하는 색상
                                            : PGWBriefData?.idevice_alive_info?.down_count !== 0
                                            ? '#FFFF00' // 'alarm_minor'에 해당하는 색상
                                            : '#03C75A', // 'alarm_norm'에 해당하는 색상
                                    fontSize: 60
                                }}
                            />
                            <div style={{fontWeight:'bolder', fontSize:'20px'}}>
                                &nbsp;&nbsp;PGW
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
                                    <StyledTab label="활성" name="pgw_en" sx={{ flexGrow: 1 }} />
                                    <StyledTab label="통신" name="pgw_con" sx={{ flexGrow: 1 }} />
                                    <StyledTab label="서비스" name="pgw_en" sx={{ flexGrow: 1 }} />
                                    <StyledTab label="디바이스" name="pgw_con" sx={{ flexGrow: 1 }} />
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
                                        <ComputerOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: 활성
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'gray', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: 비활성
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'400px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:400 }}>
                                        <CardContent  
                                            sx={{padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '400px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                        {PGWDetailData
                                                        ?.filter(item => (
                                                            enableBriefValue === 0 || // '전체' 선택 시 모든 item 반환
                                                            (enableBriefValue === 1 && Chk.ChkIsEnable(item.enable)) || // '활성' 선택 시
                                                            (enableBriefValue === 2 && !Chk.ChkIsEnable(item.enable)) // '비활성' 선택 시
                                                        )).map((item, index) => (
                                                            <Grid item key={index} xs={2.4}>
                                                                <CustomTooltip 
                                                                    title={`CoA :${item.dvc_coa}`} 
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
                                                                        <ComputerOutlinedIcon sx={{color: Chk.ChkIsEnable(item.enable) ? '#03C75A' : 'gray', fontSize: 25}}/>
                                                                        <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                            {item.dvc_nm}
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
                                            value={statusBriefValue}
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
                                        <ComputerOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: ON
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'#F4361E', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: OFF
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'400px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:400 }}>
                                        <CardContent  
                                            sx={{padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '400px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                        {PGWDetailData
                                                        ?.filter(item => 
                                                            Chk.ChkIsEnable(item.enable) && ( // 활성 상태일 때만 필터링 조건 적용
                                                                statusBriefValue === 0 || // '전체' 선택 시
                                                                (statusBriefValue === 1 && Chk.ChkIsSysOn(item.sys_sts)) || // '활성' 선택 시
                                                                (statusBriefValue === 2 && !Chk.ChkIsSysOn(item.sys_sts)) // '비활성' 선택 시
                                                            )
                                                        ).map((item, index) => (
                                                            <Grid item key={index} xs={2.4}>
                                                                <CustomTooltip 
                                                                    title={`CoA :${item.dvc_coa}`} 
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
                                                                        <ComputerOutlinedIcon sx={{color: Chk.ChkIsSysOn(item.sys_sts) ? '#03C75A' : '#F4361E', fontSize: 25}}/>
                                                                        <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                            {item.dvc_nm}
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
                            <TabPanel value={value} index={2} dir={theme.direction}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                            value={aliveBriefValue}
                                            onChange={handleAliveBrief}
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
                                        <ComputerOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: UP
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'#FF6D00', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: DOWN
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'400px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:400 }}>
                                        <CardContent  sx={{
                                            padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '400px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                        {PGWDetailData?.filter(item => 
                                                            Chk.ChkIsEnable(item.enable) && ( // 활성 상태일 때만 필터링 조건 적용
                                                                aliveBriefValue === 0 || // '전체' 선택 시
                                                                (aliveBriefValue === 1 && Chk.ChkIsAliveUp(item.alive)) || // '활성' 선택 시
                                                                (aliveBriefValue === 2 && !Chk.ChkIsAliveUp(item.alive)) // '비활성' 선택 시
                                                            )
                                                        )
                                                        .map((item, index) => (
                                                            <Grid item key={index} xs={2.4}>
                                                                <CustomTooltip 
                                                                    title={`CoA :${item.dvc_coa}`} 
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
                                                                        <ComputerOutlinedIcon sx={{color: Chk.ChkIsAliveUp(item.alive)? '#03C75A' : '#FF6D00', fontSize: 25}}/>
                                                                        <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                            {item.dvc_nm}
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
                            {/* <TabPanel value={value} index={3} dir={theme.direction}>
                            <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                            value={tunnelBriefValue}
                                            onChange={handleTunnelBrief}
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
                                            <MenuItem value='전체' sx={{fontSize:'13px'}}>전체</MenuItem>
                                            <MenuItem value='UP' sx={{fontSize:'13px'}}>UP</MenuItem>
                                            <MenuItem value='DOWN' sx={{fontSize:'13px'}}>DOWN</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                        <ComputerOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;UP
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'#FF6D00', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;DOWN
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'415px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:360 }}>
                                        <CardContent  sx={{
                                            padding:'8px', 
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
                                                        {PGWAllData?.message
                                                        ?.filter(item => {
                                                            if (tunnelBriefValue === '전체' && item.enable === 1) return true; // '전체' 선택시 모든 item 반환
                                                            if (tunnelBriefValue === 'UP' && item.enable === 1 && item.tunnel_updown === 1 ) return true; // '활성' 선택시 enable이 1인 item만 반환
                                                            if (tunnelBriefValue === 'DOWN' && item.enable === 1 && item.tunnel_updown === 2 ) return true; // '비활성' 선택시 enable이 2인 item만 반환
                                                            return false; // 그 외 경우는 item을 필터링에서 제외
                                                        }).map((item, index) => (
                                                            <Grid item key={index} xs={2.4}>
                                                                <CustomTooltip 
                                                                    title={`CoA :${item.dvc_coa}`} 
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
                                                                        <ComputerOutlinedIcon sx={{color: item.tunnel_updown === 1 ? '#03C75A' : '#FF6D00', fontSize: 25}}/>
                                                                        <div style={{fontSize: '9px', textAlign: 'center', width:'70px'}}>
                                                                            {item.dvc_nm}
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
                            </TabPanel> */}
                            <TabPanel value={value} index={3} dir={theme.direction}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <div>
                                        <FormControl sx={{ margin:'8px 8px 8px 0px', minWidth: 120, minHeight: 30 }}>
                                            <Select
                                                value={deviceBriefValue}
                                                onChange={handleDeviceBrief}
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
                                                {SelOpt.SelectAllIotStsOption.map((option) => (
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
                                        <ComputerOutlinedIcon sx={{color:'#03C75A', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: ALIVE
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'#FFD600', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: DEAD
                                        </div>
                                        &nbsp;&nbsp;<ComputerOutlinedIcon sx={{color:'black', fontSize:30}}/>
                                        <div style={{fontSize:'13px'}}>
                                            &nbsp;&nbsp;: NoMON(모니터링안함)
                                        </div>
                                    </div>
                                </div>
                                <div style={{height:'400px'}}>
                                    <Card sx={{ minWidth: 275, minHeight:400 }}>
                                        <CardContent  sx={{
                                            padding:'8px', 
                                            paddingBottom: '8px!important',
                                            maxHeight: '400px', // 최대 높이 설정
                                            overflowY: 'auto', // 세로 스크롤바 설정
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-start', // 좌측 정렬
                                                alignItems: 'center',
                                                flexDirection: 'row', // 가로 방향
                                            }}>
                                                <Grid container justifyContent="left" sx={{}}>
                                                {PGWDetailData
                                                    .filter(idevice => {
                                                        // 전체 선택시 모든 데이터를 반환
                                                        if (deviceBriefValue === 0) return true;

                                                        // alive 상태인 경우 필터링
                                                        if (deviceBriefValue === 1) {
                                                            return Chk.ChkIsIotAlive(idevice.status); // alive 상태 필터링
                                                        }

                                                        // dead 상태인 경우 필터링
                                                        if (deviceBriefValue === 2) {
                                                            return Chk.ChkIsIotDead(idevice.status); // dead 상태 필터링
                                                        }

                                                        // noMon 상태인 경우 필터링
                                                        if (deviceBriefValue === 3) {
                                                            return !Chk.ChkIsIotMon(idevice.status); // 모니터링 안된 상태 필터링
                                                        }

                                                        return false; // 기본적으로 false를 반환
                                                    })
                                                    .map((idevice, index) => (
                                                        <Grid item key={index} xs={2.4}>
                                                        <CustomTooltip
                                                            title={`${idevice.child_ip}`}
                                                            placement="bottom"
                                                            PopperProps={{
                                                                modifiers: [
                                                                    {
                                                                        name: 'offset',
                                                                        options: {
                                                                            offset: [0, -10],
                                                                        },
                                                                    },
                                                                ],
                                                            }}
                                                        >
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '5px 5px' }}>
                                                                <ComputerOutlinedIcon sx={{ color: Chk.ChkIsIotAlive(idevice.status) ? '#03C75A' : Chk.ChkIsIotDead(idevice.status) ? '#FFD600' : 'black', fontSize: 25 }} />
                                                                <div style={{ fontSize: '9px', textAlign: 'center', width: '70px' }}>
                                                                    {idevice.dvc_nm}-{idevice.child_nm}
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

export default PGWBrief;