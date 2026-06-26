import { Box, Button, Card, CardContent, Checkbox, Dialog, Divider, FormControl, MenuItem, NativeSelect, Select, Slider, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import BulkCmdList from '../../bulk_cmd/BulkCmdList';
import SesstionError from '../../cards/SesstionError';
import * as CvtIotCmd from '../../bulk_cmd/convert/iot/ConvertIotDeviceCmd';
import { use } from 'react';

const iotCfgHeadCells = [
    {
        id: 'iot_nm',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'iot_ip_str',
        label: 'IP',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'iot_os_str',
        label: 'OS',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_1_str',
        label: 'PORT 1',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_2_str',
        label: 'PORT 2',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_3_str',
        label: 'PORT 3',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_4_str',
        label: 'PORT 4',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'port_5_str',
        label: 'PORT 5',
        numeric: false,
        disablePadding: true,
    },
];



const EditIotBsmCfg = ({show, onHide, onRefresh, data}) => {
    const [iotName, setIotName] = useState('');
    const [iotCoa, setIotCoa] = useState('');
    const [iotActive, setIotActive] = useState(0);
    const [iotChkPeriod, setIotChkPeriod] = useState(0);
    const [iotChkThreshold, setIotChkThreshold] = useState(0);
    const [iotDevice, setIotDevice] = useState([]);
    const [iotRelPeriod, setIotRelPeriod] = useState(0);
    const [iotOS, setIotOS] = useState('');
    const [portValues, setPortValues] = useState([]);
    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [cmdData, setCmdData] = useState([]);

    const style = useMemo(() => ({
        width: 'auto',
        minWidth: '800px', // 최소 너비를 800px로 설정
        maxHeight: '90vh', // 최대 높이를 90%로 설정
        bgcolor: 'background.paper',
        borderRadius: 1,
        overflow: 'auto', // 내용이 넘쳤을 때 스크롤바 자동 생성
    }), []);

    const handlePortChange = (rowIdx, portIdx, value) => {
        setPortValues(prev =>
            prev.map((ports, idx) =>
                idx === rowIdx
                    ? ports.map((p, i) => (i === portIdx ? value : p))
                    : ports
            )
        );
    };

    const handleOSChange = (event, idx) => {
        const { value } = event.target;
        setIotOS(prev => prev.map((os, i) => i === idx ? value : os));
    };

    const handleCancelButton = () => {
        setIotName('');
        setIotCoa('');
        setIotActive(0);
        setIotChkPeriod(0);
        setIotChkThreshold(0);
        setIotDevice([]);
        setIotRelPeriod(0);
        onHide();
    };

    const handleActiveSwitchChange = (event) => {
        setIotActive(event.target.checked ? 1 : 2);
    }

    const handleIotChkPeriodChange = (event) => {
        setIotChkPeriod(event.target.value);
    };

    const handleIotChkThresholdChange = (event) => {
        setIotChkThreshold(event.target.value);
    };

    const handleIotRelPeriodChange = (event) => {
        setIotRelPeriod(event.target.value);
    };

    const handleButtonEditIotCfg = () => {

        const sendData = buildData();
        console.log(sendData);

        let cmd = {};

        cmd = CvtIotCmd.getIotModifyBsmCfgToBulkCmd(
            data.dvc_nm,
            sendData
        );

        setCmdData(cmd);
        setModalBulkCmd(true);
    };

    const buildData = () => {
        const sendData = {
            device_id: data.dvc_id,
            use_block_steal_mac: iotActive,
            check_period: iotChkPeriod,
            check_threshold: iotChkThreshold,
            release_period: iotRelPeriod,
            idevice_config_list: [],
        };

        for (let idx = 0; idx < iotDevice.length; idx++) {
            let idevice = iotDevice[idx];
            let item = {
                ip_string: idevice.iot_ip_str,
                ip: idevice.iot_ip,
                os: iotOS[idx], // 변경된 OS 값 반영
                port_list: [],
            };

            // 변경된 포트 값 반영
            if (portValues[idx]) {
                for (let port of portValues[idx]) {
                    if (port > 0) {
                        item.port_list.push(Number(port));
                    }
                }
            }

            item.port_list.sort((a, b) => a - b);
            sendData.idevice_config_list.push(item);
        }

        return sendData;
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        onRefresh();
        onHide();
    };

    const getOsToStr = (val) => {
        if (val === 1) {
            return 'ANDROID';
        } else if (val === 2) {
            return 'LINUX';
        } else if (val === 3) {
            return 'WINDOWS';
        } else if (val === 0) {
            return 'NONE';
        } else {
            return '---';
        }
    }

    const selectOSOptions = [
        { value: 0, label: getOsToStr(0) },
        { value: 1, label: getOsToStr(1) },
        { value: 2, label: getOsToStr(2) },
        { value: 3, label: getOsToStr(3) },
    ];

    useEffect(() => {
        if (show && data) {
            setIotName(data.dvc_nm);
            setIotCoa(data.dvc_coa);
            setIotActive(data.active);
            setIotChkPeriod(data.check_period);
            setIotChkThreshold(data.check_threshold);
            setIotDevice(data.idevice_list);
            setIotRelPeriod(data.release_period);
            // idevice_list의 첫 번째 장치의 port_list 값을 각각의 state에 할당
            if (data.idevice_list && data.idevice_list.length > 0) {
                setIotOS(
                    data.idevice_list.map(dev =>
                        dev.iot_os ? dev.iot_os : ''
                    )
                )
                setPortValues(
                    data.idevice_list.map(dev =>
                        dev.port_list ? [...dev.port_list] : ['', '', '', '', '']
                    )
                );
            }
            console.log(data);
        }
    }, [show, data]);

    return (
        <Dialog
            open={show} 
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center', // Flexbox를 사용하여 중앙 정렬
            }}
            PaperProps={{
                sx: {
                    minWidth: '800px', // Dialog 전체에 적용
                    maxWidth: 'none',  // 기본 maxWidth 제한 해제
                }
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
                        height: '60px',
                    }}>
                        <div style={{margin: '10px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                            정보 수정
                        </div>
                    </div>
                    <div>
                        <Card sx={{overflowY: 'auto', width:'800px'}}>
                            <CardContent>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'200px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>이름</div>
                                    <TextField
                                        autoComplete='off'
                                        id='iot_nm'
                                        variant="standard"
                                        style={{width:'100%'}}
                                        value={iotName || ''}
                                        InputProps={{ readOnly: true }} 
                                        sx={{
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px dashed #ccc', // 대쉬선 적용
                                            },
                                            '& .MuiOutlinedInput-input': {
                                                padding: '8px'
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'200px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>CoA</div>
                                    <TextField
                                        autoComplete='off'
                                        id='iot_coa'
                                        variant="standard"
                                        style={{width:'100%'}}
                                        value={iotCoa || ''}
                                        InputProps={{ readOnly: true }} 
                                        sx={{
                                            '& .MuiInput-underline:before': {
                                                borderBottom: '1px dashed #ccc', // 대쉬선 적용
                                            },
                                            '& .MuiOutlinedInput-input': {
                                                padding: '8px'
                                            },
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                    fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'152px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>활성</div>
                                    <Checkbox
                                        checked={iotActive === 1}
                                        onChange={handleActiveSwitchChange}
                                        sx={{
                                            '&.Mui-checked': {
                                                color: '#171C61', // 원하는 색상
                                            },
                                            width: '30px',
                                            height: '30px',
                                        }}
                                    />
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'157px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>점검 주기(초)</div>
                                    <Box sx={{ width: '600px', height:'auto' }} >
                                        <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'12px', 
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            textAlign: 'center',
                                            height:'16px',
                                            width:'120px',
                                        }}>{iotChkPeriod} (2 to 60, step 1)</div>
                                        <div
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => { e.stopPropagation(); }}
                                            onMouseUp={(e) => { e.stopPropagation();}}
                                            onMouseLeave={(e) => { e.stopPropagation(); }}
                                            onTouchStart={(e) => { e.stopPropagation(); }}
                                            onTouchEnd={(e) => { e.stopPropagation(); }}
                                        >
                                            <Slider
                                                value={iotChkPeriod}
                                                onChange={handleIotChkPeriodChange}
                                                valueLabelDisplay="auto"
                                                step={1}
                                                marks
                                                min={2}
                                                max={60}
                                                sx={{
                                                    zIndex: 3,
                                                    position: 'relative',
                                                    color: '#383C77', // 슬라이더의 기본 색상
                                                    '& .MuiSlider-thumb': {
                                                        backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                    },
                                                    '& .MuiSlider-track': {
                                                        backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                    },
                                                    '& .MuiSlider-rail': {
                                                        color: '#383C77', // 슬라이더 레일의 색상
                                                    },
                                                    '& .MuiSlider-valueLabel': {
                                                        backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                    },
                                                }}
                                            />
                                        </div>
                                    </Box>
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'157px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>임계치(횟수)</div>
                                    <Box sx={{ width: '600px', height:'auto' }} >
                                        <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'12px', 
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            textAlign: 'center',
                                            height:'16px',
                                            width:'120px',
                                        }}>{iotChkThreshold} (1 to 10, step 1)</div>
                                        <div
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => { e.stopPropagation(); }}
                                            onMouseUp={(e) => { e.stopPropagation();}}
                                            onMouseLeave={(e) => { e.stopPropagation(); }}
                                            onTouchStart={(e) => { e.stopPropagation(); }}
                                            onTouchEnd={(e) => { e.stopPropagation(); }}
                                        >
                                            <Slider
                                                value={iotChkThreshold}
                                                onChange={handleIotChkThresholdChange}
                                                valueLabelDisplay="auto"
                                                step={1}
                                                marks
                                                min={1}
                                                max={10}
                                                sx={{
                                                    zIndex: 3,
                                                    position: 'relative',
                                                    color: '#383C77', // 슬라이더의 기본 색상
                                                    '& .MuiSlider-thumb': {
                                                        backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                    },
                                                    '& .MuiSlider-track': {
                                                        backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                    },
                                                    '& .MuiSlider-rail': {
                                                        color: '#383C77', // 슬라이더 레일의 색상
                                                    },
                                                    '& .MuiSlider-valueLabel': {
                                                        backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                    },
                                                }}
                                            />
                                        </div>
                                    </Box>
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'157px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>자동 해제 시간(분)</div>
                                    <Box sx={{ width: '600px', height:'auto' }} >
                                        <div style={{backgroundColor:'#383C77', color:'white', padding:'2px', borderRadius:'6px', fontSize:'12px', 
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            textAlign: 'center',
                                            height:'16px',
                                            width:'150px',
                                        }}>{iotRelPeriod} (5 to 1440, step 1)</div>
                                        <div
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => { e.stopPropagation(); }}
                                            onMouseUp={(e) => { e.stopPropagation();}}
                                            onMouseLeave={(e) => { e.stopPropagation(); }}
                                            onTouchStart={(e) => { e.stopPropagation(); }}
                                            onTouchEnd={(e) => { e.stopPropagation(); }}
                                        >
                                            <Slider
                                                value={iotRelPeriod}
                                                onChange={handleIotRelPeriodChange}
                                                valueLabelDisplay="auto"
                                                step={1}
                                                marks
                                                min={5}
                                                max={1440}
                                                sx={{
                                                    zIndex: 3,
                                                    position: 'relative',
                                                    color: '#383C77', // 슬라이더의 기본 색상
                                                    '& .MuiSlider-thumb': {
                                                        backgroundColor: '#383C77', // 슬라이더 핸들의 색상
                                                    },
                                                    '& .MuiSlider-track': {
                                                        backgroundColor: '#383C77', // 슬라이더 트랙의 색상
                                                    },
                                                    '& .MuiSlider-rail': {
                                                        color: '#383C77', // 슬라이더 레일의 색상
                                                    },
                                                    '& .MuiSlider-valueLabel': {
                                                        backgroundColor: '#383C77', // 슬라이더 값 레이블의 배경색
                                                    },
                                                }}
                                            />
                                        </div>
                                    </Box>
                                </Typography>
                                <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                                fontSize:'14px', padding:'5px 10px'}}>
                                    <div style={{width:'157px', height:'25px', padding:'5px 0px', fontSize:'14px', display: 'flex', alignItems: 'center'}}>연동 Device 목록</div>
                                </Typography>   
                                <Box sx={{ maxWidth: '750px', width: '100%', padding: '0px 10px', display: 'flex', justifyContent: 'center' }}>
                                    <Table
                                        size="small"
                                        sx={{
                                            minWidth: 600, // 800보다 작게 조정
                                            width: '100%', // 부모(Box)에 맞춤
                                            backgroundColor: '#EEEEEE',
                                            borderRadius: '6px',
                                            borderBottom: 'none',
                                            boxShadow: '0 1px 5px #0003, 0 2px 2px #00000024, 0 3px 1px -2px #0000001f', // 그림자 효과 추가
                                        }}
                                    >
                                        <TableHead>
                                            <TableRow>
                                                {iotCfgHeadCells.map((cell, idx) => (
                                                    <TableCell
                                                        key={cell.id}
                                                        sx={{
                                                            fontSize: '12px',
                                                            fontWeight: 600,
                                                            padding: '5px 10px',
                                                            ...(idx === 0 && { paddingLeft: '15px' }) // 첫 번째 셀에만 적용
                                                        }}
                                                    >
                                                        {cell.label}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {iotDevice && iotDevice.length > 0 ? (
                                                iotDevice
                                                    // .slice(...) // 필요시 페이징
                                                    .map((idevice, idx) => (
                                                        <TableRow
                                                            key={idx}
                                                            sx={idx === iotDevice.length - 1 ? { borderBottom: 'none' } : {}}
                                                        >
                                                            <TableCell sx={{ fontSize: '12px', padding: '10px', paddingLeft:'15px', ...(idx === iotDevice.length - 1 && { borderBottom: 'none', width:'15%' }) }}>{idevice.iot_nm}</TableCell>
                                                            <TableCell sx={{ fontSize: '12px', padding: '10px', ...(idx === iotDevice.length - 1 && { borderBottom: 'none' }), width:'15%' }}>{idevice.iot_ip_str}</TableCell>
                                                            <TableCell sx={{ fontSize: '12px', padding: '10px', ...(idx === iotDevice.length - 1 && { borderBottom: 'none', width:'15%' }) }}>
                                                                <Select
                                                                    id={`iot_os_${idx}`}
                                                                    value={iotOS[idx] ?? ''}
                                                                    onChange={e => handleOSChange(e, idx)}
                                                                    variant="standard" // 하단 테두리만
                                                                    sx={{
                                                                        width: '100%',
                                                                        fontSize: '14px',
                                                                        paddingTop:'4px',
                                                                        '& .MuiInput-underline:before': {
                                                                            borderBottom: '1px solid #ccc', // 하단 테두리
                                                                        },
                                                                        '& .MuiInput-underline:hover:before': {
                                                                            borderBottom: '2px solid #171C61', // hover시 진하게
                                                                        },
                                                                        '& .MuiInput-underline:after': {
                                                                            borderBottom: '2px solid #171C61', // 선택시 진하게
                                                                        },
                                                                    }}
                                                                >
                                                                    {selectOSOptions.map(option => (
                                                                        <MenuItem key={option.value} value={option.value} sx={{ fontSize: '14px' }}>
                                                                            {option.label}
                                                                        </MenuItem>
                                                                    ))}
                                                                </Select>
                                                            </TableCell>
                                                            {idevice.port_list && idevice.port_list.length > 0 ? (
                                                                idevice.port_list.map((port, portIdx) => (
                                                                    <TableCell key={portIdx} sx={{ fontSize: '12px', padding: '10px', ...(idx === iotDevice.length - 1 && { borderBottom: 'none' }), width:'10%' }}>
                                                                        <TextField
                                                                            autoComplete='off'
                                                                            id={`port_${portIdx+1}_${idx}`}
                                                                            type="number"
                                                                            variant="standard"
                                                                            style={{width:'100%'}}
                                                                            value={portValues[idx]?.[portIdx] ?? ''}
                                                                            onChange={e => handlePortChange(idx, portIdx, e.target.value)}
                                                                            sx={{
                                                                                '& .MuiOutlinedInput-input': {
                                                                                    padding: '8px'
                                                                                },
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                ))
                                                            ) : null}
                                                        </TableRow>
                                                    ))
                                            ) : null}
                                        </TableBody>
                                    </Table>
                                </Box>
                            </CardContent>
                            <Divider />
                            <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'10px 0px'}}>
                            <Button variant="contained" onClick={handleCancelButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                            <Button
                                variant="contained"
                                onClick={handleButtonEditIotCfg}
                                sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                            >
                                확인
                            </Button>
                            </div>
                        </Card>
                    </div>
                </div>
                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData}/>
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>   
            </Box>
        </Dialog>
    );
}

export default EditIotBsmCfg;