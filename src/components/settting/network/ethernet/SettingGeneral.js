import { Box, Button, ButtonGroup, Divider, FormControl, FormControlLabel, InputLabel, MenuItem, Select, styled, Switch, TextField, Typography } from '@mui/material';
import ArrowCircleUpIcon from '@mui/icons-material/ArrowCircleUp';
import ArrowCircleDownIcon from '@mui/icons-material/ArrowCircleDown';
import SaveIcon from '@mui/icons-material/Save';
import React, { useEffect, useState } from 'react';

const linkModeOptions = ['Auto', 'Manual'];

const autoMtuOptions = [
    { value: true, label: 'Automatic' },
    { value: false, label: 'Manual' }
];

const CustomButton = styled('div')(({ theme, selected, position }) => ({
    fontSize: '14px', // 글씨 크기,
    padding: '4px 15px', // 안쪽 여백
    border: 'none', // 테두리 제거
    borderTopLeftRadius: position === 'first' ? '50px' : '0px',
    borderBottomLeftRadius: position === 'first' ? '50px' : '0px',
    borderTopRightRadius: position === 'last' ? '50px' : '0px',
    borderBottomRightRadius: position === 'last' ? '50px' : '0px',
    backgroundColor: selected ? '#171C61' : 'white', // 선택된 버튼과 선택되지 않은 버튼의 배경색
    color: selected ? 'white' : '#666666', // 선택된 버튼과 선택되지 않은 버튼의 글씨 색상
    cursor: 'pointer', // 클릭 가능하게 설정
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: selected ? '#171C61' : '#f0f0f0', // 선택된 버튼과 선택되지 않은 버튼의 호버 배경색
    },
}));

const SettingGeneral = ({data}) => {
    const [interfaceName, setInterfaceName] = useState(data.intf_name || '');
    const [type, setType] = useState(data.intf_type || '');
    const [description, setDescription] = useState(data.intf_desc || '');
    const [enableLink, setEnableLink] = useState(data.eth_info.link_state === 'up');
    const [currentSpeed] = useState(
        data.eth_info.link_speed || ''
    );
    const [currentDuplex] = useState(
        data.eth_info.link_duplex || ''
    );
    const [macAddr] = useState(data.intf_mac_addr || '');
    const [selectedMode, setSelectedMode] = useState('Auto');
    const [automtu, setAutomtu] = useState(true);
    const [mtusize, setMtusize] = useState(data.intf_mtu || '');

    const handleChange = (id, event) => {
        if (id === 'interfaceName') {
            setInterfaceName(event.target.value);
        } else if (id === 'description') {
            setDescription(event.target.value);
        } else if (id === 'mtusize') {
            setMtusize(event.target.value);
        }
    }

    const handleButtonClick = (button) => {
        setAutomtu(button);
    };

    const submit = () => {
        const updateData = {
            intf_name: interfaceName,
            intf_type: type,
            intf_desc: description,
            intf_mtu: automtu ? null : mtusize,
            link_mode: selectedMode,
            admin_state: enableLink ? 'up' : 'down',
        };
        console.log('updateData >>> ', updateData);
    }

    useEffect(() => {
        console.log('data >>> ', data);
    }, [data]);


    return (
        <div style={{padding:'16px'}}>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'5px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>Interface Name</div>
                <TextField
                    autoComplete='off'
                    id='interfaceName'
                    variant="filled"
                    style={{width:'400px'}}
                    value={interfaceName || ''}
                    InputProps={{
                        readOnly: true,
                        disableUnderline: true // 밑줄 제거
                    }}
                    sx={{
                        '& .MuiFilledInput-root': {
                            padding: '6px 0px', // 전체 필드 패딩
                        },
                        '& .MuiInputBase-input': {
                            fontSize: '14px',
                            padding: '4px 12px', // 입력란 패딩
                        }
                    }}
                />
            </Typography>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'5px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>Interface Type</div>
                <FormControl variant="outlined" sx={{ width: '400px' }}>
                    <Select
                        labelId="intf-type-label"
                        id="intf-type"
                        value={type}
                        onChange={e => setType(e.target.value)}
                        size="small"
                        sx={{
                            fontSize: '14px',
                            padding: '6px 12px',
                            '& .MuiSelect-outlined': {
                                padding: '4px 2px',
                            }
                        }}
                    >
                        <MenuItem value="Layer3" sx={{ fontSize: '14px' }}>Layer3</MenuItem>
                        <MenuItem value="Layer2" sx={{ fontSize: '14px' }}>Layer2</MenuItem>
                    </Select>
                </FormControl>
            </Typography>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'5px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>Description</div>
                <TextField
                    autoComplete='off'
                    id='description'
                    variant="outlined"
                    style={{width:'400px'}}
                    value={description}
                    onChange={e => handleChange('description', e)}
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            padding: '6px 0px', // 전체 필드 패딩
                        },
                        '& .MuiOutlinedInput-input': {
                            fontSize: '14px',
                            padding: '4px 12px', // 입력란 패딩
                        },
                        '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#171C61', // 포커스 시 테두리 색상
                        }
                    }}
                />
            </Typography>
            <Divider style={{marginTop:'10px', marginBottom:'10px'}} />
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography sx={{ width: 120 }}>Link is {enableLink ? 'up' : 'down'}</Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={enableLink}
                            onChange={(_, checked) => setEnableLink(checked)}
                            color='red'
                            icon={
                                <ArrowCircleDownIcon
                                    sx={{
                                        backgroundColor: 'gray', // 초록색 원 배경
                                        color: '#fff',              // 화살표 색상(흰색)
                                        fontSize: 20,               // 아이콘 크기 크게
                                        borderRadius: '50%',
                                        boxShadow: 2,               // 그림자 효과
                                        padding: '4px',             // 아이콘 내부 여백
                                    }}
                                />
                            }
                            checkedIcon={
                                <ArrowCircleUpIcon
                                    sx={{
                                        backgroundColor: '#4CAF50',
                                        color: '#fff',
                                        fontSize: 20,
                                        borderRadius: '50%',
                                        boxShadow: 2,
                                        padding: '4px',
                                    }}
                                />
                            }
                            size="medium"
                            sx={{
                                '& .MuiSwitch-track': {
                                    backgroundColor: enableLink ? '#94CF97' : '#9E9E9E', // 상태에 따라 색상 변경
                                },
                                '& .MuiSwitch-switchBase': {
                                    top: '-4px', // 머리(핸들) 위치를 위로 조정
                                }
                            }}
                        />
                    }
                    label=""
                    sx={{ mr: 2, height: 'auto' }}
                />
                <Typography sx={{ width: 100 }}>Link Speed</Typography>
                <TextField
                    variant="filled"
                    value={currentSpeed ? `${currentSpeed} Mbps` : ''}
                    InputProps={{ readOnly: true, disableUnderline: true }}
                    sx={{
                        width: 140,
                        mx: 1,
                        height: 40,
                        '& .MuiFilledInput-root': {
                            minHeight: 40,
                        },
                        '& .MuiInputBase-input': {
                            fontSize: '13px',
                            padding: '10px 12px',
                            whiteSpace: 'pre-line', // 줄바꿈 허용
                        }
                    }}
                />
                <Typography sx={{ width: 80 }}>Duplex</Typography>
                <TextField
                    variant="filled"
                    value={currentDuplex}
                    InputProps={{ readOnly: true, disableUnderline: true }}
                    sx={{
                        width: 120,
                        mx: 1,
                        height: 40,
                        '& .MuiFilledInput-root': {
                            minHeight: 40,
                        },
                        '& .MuiInputBase-input': {
                            fontSize: '13px',
                            padding: '10px 12px',
                            whiteSpace: 'pre-line', // 줄바꿈 허용
                        }
                    }}
                />
            </Box>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'10px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>MAC Address</div>
                <TextField
                    autoComplete='off'
                    id='macAddr'
                    variant="filled"
                    style={{width:'400px'}}
                    value={macAddr || ''}
                    InputProps={{
                        readOnly: true,
                        disableUnderline: true // 밑줄 제거
                    }}
                    sx={{
                        '& .MuiFilledInput-root': {
                            padding: '6px 0px', // 전체 필드 패딩
                        },
                        '& .MuiInputBase-input': {
                            fontSize: '14px',
                            padding: '4px 12px', // 입력란 패딩
                        }
                    }}
                />
            </Typography>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'10px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>Link Mode</div>
                <FormControl variant="outlined" sx={{ width: '400px' }}>
                    <Select
                        id="link-mode"
                        value={selectedMode}
                        onChange={e => setSelectedMode(e.target.value)}
                        size="small"
                        sx={{
                            fontSize: '14px',
                            padding: '6px 12px',
                            '& .MuiSelect-outlined': {
                                padding: '4px 2px',
                            }
                        }}
                    >
                        {linkModeOptions.map((option) => (
                            <MenuItem key={option} value={option} sx={{ fontSize: '14px' }}>
                                {option}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Typography>
            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
            fontSize:'14px', padding:'10px 10px'}}>
                <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>MTU</div>
                <Box sx={{ boxShadow: 3, borderRadius: 5 }}>
                    <ButtonGroup variant="text" aria-label="Basic button group"
                        sx={{
                            '& .MuiButton-root': {
                                fontSize: '10px !important',
                            },
                            height: '40px',
                            borderRadius: '5px',
                            '& .MuiButtonGroup-grouped:not(:last-of-type)': {
                                borderRight: 'none',
                            },
                            '& .MuiButtonGroup-grouped': {
                                borderColor: 'transparent',
                            }
                        }}
                    >
                        {autoMtuOptions.map((button, index) => {
                            const isSelected = automtu === button.value;
                            const position = index === 0 ? 'first' : index === autoMtuOptions.length - 1 ? 'last' : 'middle';
                            return (
                                <CustomButton
                                    key={button.value}
                                    selected={isSelected}
                                    position={position}
                                    onClick={() => handleButtonClick(button.value)}
                                >
                                    {button.label}
                                </CustomButton>
                            );
                        })}
                    </ButtonGroup>
                </Box>
            </Typography>{
                !automtu && (
                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'center', 
                    fontSize:'14px', padding:'10px 10px'}}>
                        <div style={{width:'160px', height:'23px', padding:'5px 0px 5px 0px', fontSize:'14px', fontWeight:550}}>MTU Size</div>
                        <TextField
                            autoComplete='off'
                            id='mtusize'
                            variant="outlined"
                            style={{width:'175px'}}
                            value={mtusize}
                            onChange={e => handleChange(e.target.value, 'mtusize')}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '5px',
                                },
                                '& .MuiOutlinedInput-input': {
                                    padding: '10px 12px',
                                    fontSize: '14px',
                                }
                            }}
                        />
                    </Typography>
                )
            }
            <Divider style={{marginTop:'10px', marginBottom:'10px'}} />
            <div>
                <Button
                    variant="contained"
                    sx={{
                        height:'35px',
                        minWidth:'80px',
                        margin:'0px 5px', 
                        backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}
                    }}
                    onClick={submit}
                >
                    <SaveIcon/>&nbsp;설정저장
                </Button>
            </div>
        </div>
    )
}

export default SettingGeneral;