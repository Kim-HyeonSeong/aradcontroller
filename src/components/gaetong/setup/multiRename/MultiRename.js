import React, { act, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Divider, FormControl, MenuItem, Select } from '@mui/material';
import RenameVNG from '../../../vn/vn/vng/RenameVNG';
import RenameVN from '../../../vn/vn/vn/RenameVN';
import RenameSNWG from '../../../vn/snw/snwg/RenameSNWG';
import RenameSNW from '../../../vn/snw/snw/RenameSNW';
import RenamePGW from '../../../pgw/pgw/RenamePGW';

const selectOption = [
    { value: 0, label: '가상 네트워크(VN) Group' },
    { value: 1, label: '가상 네트워크(VN)' },
    { value: 2, label: '서비스 네트워크(SNW) Group' },
    { value: 3, label: '서비스 네트워크(SNW)' },
    { value: 4, label: 'PGW' },
]

const MultiRename = () => {
    const [value, setValue] = useState(0);

    const handleChange = (event) => {
        setValue(event.target.value);
    }


return (
        <div style={{padding:'8px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
            <Box sx={{ width:'100%' }}>
                <div style={{
                    display:'flex', justifyContent:'left', alignItems:'flex-start',
                }}>
                    <div style={{
                        marginRight:'10px',
                        marginTop:'7px',
                    }}>
                        <span style={{ 
                            lineHeight: '1', 
                            display: 'flex', 
                            alignItems: 'center', 
                            fontSize:'14px',
                        }}>
                            선택 : 
                        </span>
                    </div>
                    <FormControl variant="standard" sx={{
                        width:'300px',
                    }}>
                        <Select
                            labelId="select-label"
                            id="selectValue"
                            value={value ?? ''}
                            onChange={handleChange}
                            autoComplete='off'
                            sx={{
                                height: '26.5px',
                                '.MuiSelect-select': {
                                    height: '26.5px',
                                    alignItems: 'center',
                                    paddingTop: '0px',
                                    paddingBottom: '0px',
                                    lineHeight: '26.5px',
                                    fontSize:'13px',
                                }
                            }}
                            MenuProps={{
                                PaperProps: {
                                    sx: {
                                        '& .MuiList-root': {
                                            paddingTop: '3px',
                                            paddingBottom: '3px'
                                        },
                                        '& .MuiMenuItem-root': {
                                            fontSize: '13px',
                                            padding: '3px 8px'
                                        }
                                    }
                                }
                            }}
                        >
                            {
                                selectOption.map((item, index) => (
                                    <MenuItem 
                                        key={index} 
                                        value={item.value}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', fontSize:'13px' }}>
                                            {item.label}
                                        </div>
                                    </MenuItem>
                                ))
                            }
                        </Select>
                    </FormControl>
                </div>
            </Box>
            <Divider sx={{ margin: '10px 0px' }} />
            <Box sx={{ width:'100%' }}>
                {value === 0 && 
                    <RenameVNG
                        show={true}
                        onHide={() => {}}
                    />
                }
                {value === 1 && 
                    <RenameVN
                        show={true}
                        onHide={() => {}}
                    />
                }
                {value === 2 && 
                    <RenameSNWG
                        show={true}
                        onHide={() => {}}
                    />
                }
                {value === 3 && 
                    <RenameSNW
                        show={true}
                        onHide={() => {}}
                    />
                }
                {value === 4 && 
                    <RenamePGW
                        show={true}
                        onHide={() => {}}
                    />
                }
            </Box>
        </div>
    );
}

export default MultiRename;