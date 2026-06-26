import { ButtonBase, IconButton, styled, TextField, Typography } from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';
import CancelIcon from '@mui/icons-material/Cancel';
import React, { useState } from 'react';

const HoverableDiv = styled(ButtonBase, {
    shouldForwardProp: (prop) => prop !== 'isSliderActive',
        })(({ theme, isSliderActive }) => ({
        width: '100%',
        height: 'auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        cursor: 'pointer',
        transition: 'background-color 0.3s ease',
        backgroundColor: 'white',
        borderRadius: '4px',
        ...(isSliderActive ? {} : {
      '&:hover': {
            backgroundColor: '#E8E8E8',
            '& .inner-div': {
                backgroundColor: '#aaaaaa',
            },
        },
        '&:active': {
            backgroundColor: '#D1D1D1',
        },
    })
}));

const SystemSettingLocation = ({ locationTag, setLocationTag }) => {

    const addLocationTag = () => {
        const newTagNumber = locationTag.length + 1;
        const newTag = {
            id: Date.now(),
            name: `TAG ${newTagNumber}`,
            value: ''
        };
        setLocationTag([...locationTag, newTag]);
    }

    const removeLocationTag = (id) => {
        const filteredTags = locationTag.filter(tag => tag.id !== id);
        // 삭제 후 남은 태그들의 이름을 순차적으로 재정렬
        const renumberedTags = filteredTags.map((tag, index) => ({
            ...tag,
            name: `TAG ${index + 1}`
        }));
        setLocationTag(renumberedTags);
    }

    const handleLocationTagChange = (id, value) => {
        setLocationTag(locationTag.map(tag => 
            tag.id === id ? { ...tag, value } : tag
        ));
    }

    return (
        <div style={{height:'750px'}}>
            <Typography component='div' sx={{border:'1px solid #DDDDDD'}}>
                <HoverableDiv component="div">
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '14-px', color: 'inherit' }}>Location</div>
                        <div style={{ fontSize: '12px', color: '#757575', whiteSpace: 'nowrap' }}>Location Tag.</div>
                    </div>
                    <div style={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'flex-end', 
                        alignItems: 'flex-end',
                        width: '100%', 
                        borderRadius: '4px',
                        gap: '8px'
                    }}>
                        <div style={{
                            display:'flex',
                            flexWrap: 'wrap',
                            justifyContent:'flex-end',
                            alignItems:'center',
                            gap: '8px',
                            width: '100%'
                        }}>
                            {locationTag.map((tag) => (
                                <div key={tag.id} style={{ 
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                }}>
                                    <div style={{ fontSize: '14px', color: '#757575', minWidth: '50px' }}>
                                        {tag.name}
                                    </div>
                                    <TextField
                                        size="small"
                                        variant="standard"
                                        value={tag.value}
                                        onChange={(e) => handleLocationTagChange(tag.id, e.target.value)}
                                        sx={{ width: '40px' }}
                                    />
                                    <IconButton 
                                        size="small" 
                                        onClick={() => removeLocationTag(tag.id)}
                                        sx={{padding:'2px'}}
                                    >
                                        <CancelIcon sx={{
                                            fontSize:'20px', 
                                        }}/>
                                    </IconButton>
                                </div>
                            ))}
                            <IconButton 
                                size="small" 
                                onClick={addLocationTag}
                                sx={{padding:'2px'}}
                            >
                                <AddBoxIcon sx={{
                                    fontSize:'30px',
                                    color:'#3F51B5', 
                                    '&:hover': { color: '#5A6ABE'},
                                }}/>
                            </IconButton>
                        </div>
                    </div>
                </HoverableDiv>
            </Typography>
        </div>
    );
}

export default SystemSettingLocation;