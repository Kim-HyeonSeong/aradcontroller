import { Box, Button, Divider, FormControl, MenuItem, Modal, Select, TextField, Typography, Table, TableHead, TableBody, TableRow, TableCell } from '@mui/material';
import React, { useEffect, useState, useMemo } from 'react';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../../cards/SesstionError';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../../commons/CstDef';
import * as SelOpt from '../../../../../commons/SelectOption';
import * as CvtSysSetCmd from '../../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';

const EditAddressConvertRule = ({ show, onHide, onRefresh, editRule, editStatus }) => {
    const [octetData, setOctetData] = useState([]);
    const [policyName, setPolicyName] = useState('');
    const [octetValue1, setOctetValue1] = useState(0);
    const [octetValue2, setOctetValue2] = useState(0);
    const [octetValue3, setOctetValue3] = useState(0);
    const [octetValue4, setOctetValue4] = useState(0);

    const [inputType1, setInputType1] = useState(0);
    const [inputType2, setInputType2] = useState(0);
    const [inputType3, setInputType3] = useState(0);
    const [inputType4, setInputType4] = useState(0);
    const [inputPrefix, setInputPrefix] = useState('');

    const [inputStartIp1, setInputStartIp1] = useState('');
    const [inputEndIp1, setInputEndIp1] = useState('');
    const [inputStartIp2, setInputStartIp2] = useState('');
    const [inputEndIp2, setInputEndIp2] = useState('');
    const [inputStartIp3, setInputStartIp3] = useState('');
    const [inputEndIp3, setInputEndIp3] = useState('');
    const [inputStartIp4, setInputStartIp4] = useState('');
    const [inputEndIp4, setInputEndIp4] = useState('');

    const [modifyRule1, setModifyRule1] = useState('');
    const [modifyRule2, setModifyRule2] = useState('');
    const [modifyRule3, setModifyRule3] = useState('');
    const [modifyRule4, setModifyRule4] = useState('');

    const [resultStartIp1, setResultStartIp1] = useState('');
    const [resultEndIp1, setResultEndIp1] = useState('');
    const [resultStartIp2, setResultStartIp2] = useState('');
    const [resultEndIp2, setResultEndIp2] = useState('');
    const [resultStartIp3, setResultStartIp3] = useState('');
    const [resultEndIp3, setResultEndIp3] = useState('');
    const [resultStartIp4, setResultStartIp4] = useState('');
    const [resultEndIp4, setResultEndIp4] = useState('');

    const [descriptions, setDescriptions] = useState('');

    const [passName, setPassName] = useState(false);
    const [passOctet1, setPassOctet1] = useState(false);
    const [passOctet2, setPassOctet2] = useState(false);
    const [passOctet3, setPassOctet3] = useState(false);
    const [passOctet4, setPassOctet4] = useState(false);
    const [passPrefix, setPassPrefix] = useState(false);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);
    
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Calculate result based on input and modify rule
    const calculateResult = (inputValue, modifyRule) => {
        if (!inputValue || inputValue === '' || !modifyRule || modifyRule.trim() === '') {
            return inputValue || '';
        }

        try {
            let value = parseInt(inputValue);
            if (isNaN(value)) return inputValue;

            let rule = modifyRule.trim();
            let result = value;

            // Parse and evaluate the expression
            // Support: 100, +100, -100, x10, /3, x10+1, x2-5, etc.
            let operations = [];
            let currentOp = '';
            let currentNum = '';
            let firstChar = true;
            
            for (let i = 0; i < rule.length; i++) {
                let char = rule[i];
                
                if (char === '+' || char === '-' || char === 'x' || char === 'X' || char === '/' || char === '*') {
                    if (currentNum !== '') {
                        // We have accumulated a number, save current operation
                        if (currentOp === '') {
                            // Number without operator at start means addition
                            currentOp = '+';
                        }
                        operations.push({ op: currentOp, num: parseInt(currentNum) || 0 });
                        currentOp = char;
                        currentNum = '';
                    } else {
                        // No number yet, this is the operator
                        currentOp = char;
                    }
                    firstChar = false;
                } else if (char >= '0' && char <= '9') {
                    currentNum += char;
                    firstChar = false;
                }
            }
            
            // Add last operation
            if (currentNum !== '') {
                if (currentOp === '') {
                    // Pure number without operator means addition
                    currentOp = '+';
                }
                operations.push({ op: currentOp, num: parseInt(currentNum) || 0 });
            }

            // Apply operations in sequence
            for (let operation of operations) {
                if (operation.op === '+') {
                    result = result + operation.num;
                } else if (operation.op === '-') {
                    result = result - operation.num;
                } else if (operation.op === 'x' || operation.op === 'X' || operation.op === '*') {
                    result = result * operation.num;
                } else if (operation.op === '/') {
                    if (operation.num !== 0) {
                        result = Math.floor(result / operation.num);
                    }
                }
            }

            return result.toString();
        } catch (error) {
            console.error('Error calculating result:', error);
            return inputValue;
        }
    };

    const style = useMemo(() => ({
        width: '100%',
        maxWidth: '1400px',
        height: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
    }), []);

    const handleChange = (event) => {
        const { id, value } = event.target;
        if (id === 'policyName') {
            setPolicyName(value);
        } else if (id === 'inputPrefix') {
            setInputPrefix(value);
        } else if (id === 'inputStartIp_1') {
            setInputStartIp1(value);
        } else if (id === 'inputEndIp_1') {
            setInputEndIp1(value);
        } else if (id === 'inputStartIp_2') {
            setInputStartIp2(value);
        } else if (id === 'inputEndIp_2') {
            setInputEndIp2(value);
        } else if (id === 'inputStartIp_3') {
            setInputStartIp3(value);
        } else if (id === 'inputEndIp_3') {
            setInputEndIp3(value);
        } else if (id === 'inputStartIp_4') {
            setInputStartIp4(value);
        } else if (id === 'inputEndIp_4') {
            setInputEndIp4(value);
        } else if (id === 'modifyRule_1') {
            setModifyRule1(value);
        } else if (id === 'modifyRule_2') {
            setModifyRule2(value);
        } else if (id === 'modifyRule_3') { 
            setModifyRule3(value);
        } else if (id === 'modifyRule_4') {
            setModifyRule4(value);
        } else if (id === 'descriptions') {
            setDescriptions(value);
        }
    }

    const handleSelectChange = (event) => {
        const { name, value } = event.target;
        if (name === 'octet_1') {
            setOctetValue1(value);
        } else if (name === 'octet_2') {
            setOctetValue2(value);
        } else if (name === 'octet_3') {
            setOctetValue3(value);
        } else if (name === 'octet_4') {
            setOctetValue4(value);
        } else if (name === 'input_type_1') {
            setInputType1(value);
        } else if (name === 'input_type_2') {
            setInputType2(value);
        } else if (name === 'input_type_3') {
            setInputType3(value);
        } else if (name === 'input_type_4') {
            setInputType4(value);
        }
    }

    const handleCancelButton = () => {
        onHide();
        onRefresh();
        clearData();
    }

    const clearData = () => {
        setCmdData([]);
        setErrorModal(false);
        setModalBulkCmd(false);
        setErrorMessage('');

        setPolicyName('');
        setOctetValue1(0);
        setOctetValue2(0);
        setOctetValue3(0);
        setOctetValue4(0);
        setInputType1(0);
        setInputType2(0);
        setInputType3(0);
        setInputType4(0);
        setInputPrefix('');
        setInputStartIp1('');
        setInputEndIp1('');
        setInputStartIp2('');
        setInputEndIp2('');
        setInputStartIp3('');
        setInputEndIp3('');
        setInputStartIp4('');
        setInputEndIp4('');
        setModifyRule1('');
        setModifyRule2('');
        setModifyRule3('');
        setModifyRule4('');
        setResultStartIp1('');
        setResultEndIp1('');
        setResultStartIp2('');
        setResultEndIp2('');
        setResultStartIp3('');
        setResultEndIp3('');
        setResultStartIp4('');
        setResultEndIp4('');
        setDescriptions('');
        
        setPassName(false);
        setPassOctet1(false);
        setPassOctet2(false);
        setPassOctet3(false);
        setPassOctet4(false);
        setPassPrefix(false);
    }

    const handleApplyButton = () => {
        let cmdList = [];

        const sendRuleData = buildSendRuleData();
        
        if (editStatus === true) {
            let cmd = CvtSysSetCmd.getSysSetAddressingRuleModifyToBulkCmd(sendRuleData);
            cmdList.push(cmd);
        } else {
            let cmd = CvtSysSetCmd.getSysSetAddressingRuleCreateToBulkCmd(sendRuleData);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildSendRuleData = () => {
        if (editStatus === true) {
            console.log('Editing Rule Id', editRule.id)
        }
        const ruleData = {
            id: editStatus === true ? editRule.id : null,
            rule_name: String(policyName),
            description: String(descriptions),
            octets : [
                {
                    seq: 1,
                    octet_name: String(octetData.find(item => item.Value === octetValue1)?.Name || ''),
                    input_type: Number(inputType1),
                    start_val: Number(inputStartIp1),
                    end_val: inputEndIp1 === '' ? null : Number(inputEndIp1),
                    formula: String(modifyRule1)
                },
                {
                    seq: 2,
                    octet_name: String(octetData.find(item => item.Value === octetValue2)?.Name || ''),
                    input_type: Number(inputType2),
                    start_val: Number(inputStartIp2),
                    end_val: inputEndIp2 === '' ? null : Number(inputEndIp2),
                    formula: String(modifyRule2)
                },
                {
                    seq: 3,
                    octet_name: String(octetData.find(item => item.Value === octetValue3)?.Name || ''),
                    input_type: Number(inputType3),
                    start_val: Number(inputStartIp3),
                    end_val: inputEndIp3 === '' ? null : Number(inputEndIp3),
                    formula: String(modifyRule3)
                },
                {
                    seq: 4,
                    octet_name: String(octetData.find(item => item.Value === octetValue4)?.Name || ''),
                    input_type: Number(inputType4),
                    start_val: Number(inputStartIp4),
                    end_val: inputEndIp4 === '' ? null : Number(inputEndIp4),
                    formula: String(modifyRule4)
                },
                {
                    seq: 5,
                    octet_name: "Prefix",
                    input_type: 1,
                    start_val: Number(inputPrefix),
                    end_val: null,
                    formula: ''
                }
            ]
        }

        return ruleData;
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        handleCancelButton();
    }

    const getAllLocation = async () => {
        let cmd = CvtSysSetCmd.getSysSetLocationTagToBulkCmd();
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('getAllLocation ret : ', ret.data);
        updatateOctetData(ret.data);
    }

    const updatateOctetData = (data) => {
        let octetList = [];

        octetList.push({
            Name: '-',
            Value: 0
        });

        data.forEach(item => {
            octetList.push({
                Name: item.Name,
                Value: item.Id
            });
        });

        setOctetData(octetList);
    }

    // Validate IP octet value (0-255)
    const isValidIpOctet = (value) => {
        if (!value || value === '') return false; // Empty is NOT valid for non-default types
        const num = parseInt(value);
        return !isNaN(num) && num >= 0 && num <= 255;
    };

    // Validate policy name
    useEffect(() => {
        setPassName(policyName !== null && policyName.trim() !== '');
    }, [policyName]);

    // Validate 1st Octet results
    useEffect(() => {
        if (inputType1 === CstDef.INPUT_DEFAULT) {
            setPassOctet1(true);
        } else if (inputType1 === CstDef.INPUT_FIXED || inputType1 === CstDef.INPUT_NETWORK) {
            setPassOctet1(isValidIpOctet(resultStartIp1));
        } else if (inputType1 === CstDef.INPUT_RANGE) {
            setPassOctet1(isValidIpOctet(resultStartIp1) && isValidIpOctet(resultEndIp1));
        }
    }, [resultStartIp1, resultEndIp1, inputType1]);

    // Validate 2nd Octet results
    useEffect(() => {
        if (inputType2 === CstDef.INPUT_DEFAULT) {
            setPassOctet2(true);
        } else if (inputType2 === CstDef.INPUT_FIXED || inputType2 === CstDef.INPUT_NETWORK) {
            setPassOctet2(isValidIpOctet(resultStartIp2));
        } else if (inputType2 === CstDef.INPUT_RANGE) {
            setPassOctet2(isValidIpOctet(resultStartIp2) && isValidIpOctet(resultEndIp2));
        }
    }, [resultStartIp2, resultEndIp2, inputType2]);

    // Validate 3rd Octet results
    useEffect(() => {
        if (inputType3 === CstDef.INPUT_DEFAULT) {
            setPassOctet3(true);
        } else if (inputType3 === CstDef.INPUT_FIXED || inputType3 === CstDef.INPUT_NETWORK) {
            setPassOctet3(isValidIpOctet(resultStartIp3));
        } else if (inputType3 === CstDef.INPUT_RANGE) {
            setPassOctet3(isValidIpOctet(resultStartIp3) && isValidIpOctet(resultEndIp3));
        }
    }, [resultStartIp3, resultEndIp3, inputType3]);

    // Validate 4th Octet results
    useEffect(() => {
        if (inputType4 === CstDef.INPUT_DEFAULT) {
            setPassOctet4(true);
        } else if (inputType4 === CstDef.INPUT_FIXED || inputType4 === CstDef.INPUT_NETWORK) {
            setPassOctet4(isValidIpOctet(resultStartIp4));
        } else if (inputType4 === CstDef.INPUT_RANGE) {
            setPassOctet4(isValidIpOctet(resultStartIp4) && isValidIpOctet(resultEndIp4));
        }
    }, [resultStartIp4, resultEndIp4, inputType4]);

    // Validate Prefix (0-32)
    useEffect(() => {
        if (!inputPrefix || inputPrefix === '') {
            setPassPrefix(true);
        } else {
            const num = parseInt(inputPrefix);
            setPassPrefix(!isNaN(num) && num >= 0 && num <= 32);
        }
    }, [inputPrefix]);

    // Auto-calculate result for 1st Octet
    useEffect(() => {
        if (inputType1 === CstDef.INPUT_FIXED || inputType1 === CstDef.INPUT_NETWORK) {
            setResultStartIp1(calculateResult(inputStartIp1, modifyRule1));
            setResultEndIp1('');
        } else if (inputType1 === CstDef.INPUT_RANGE) {
            setResultStartIp1(calculateResult(inputStartIp1, modifyRule1));
            setResultEndIp1(calculateResult(inputEndIp1, modifyRule1));
        } else {
            setResultStartIp1('');
            setResultEndIp1('');
        }
    }, [inputStartIp1, inputEndIp1, modifyRule1, inputType1]);

    // Auto-calculate result for 2nd Octet
    useEffect(() => {
        if (inputType2 === CstDef.INPUT_FIXED || inputType2 === CstDef.INPUT_NETWORK) {
            setResultStartIp2(calculateResult(inputStartIp2, modifyRule2));
            setResultEndIp2('');
        } else if (inputType2 === CstDef.INPUT_RANGE) {
            setResultStartIp2(calculateResult(inputStartIp2, modifyRule2));
            setResultEndIp2(calculateResult(inputEndIp2, modifyRule2));
        } else {
            setResultStartIp2('');
            setResultEndIp2('');
        }
    }, [inputStartIp2, inputEndIp2, modifyRule2, inputType2]);

    // Auto-calculate result for 3rd Octet
    useEffect(() => {
        if (inputType3 === CstDef.INPUT_FIXED || inputType3 === CstDef.INPUT_NETWORK) {
            setResultStartIp3(calculateResult(inputStartIp3, modifyRule3));
            setResultEndIp3('');
        } else if (inputType3 === CstDef.INPUT_RANGE) {
            setResultStartIp3(calculateResult(inputStartIp3, modifyRule3));
            setResultEndIp3(calculateResult(inputEndIp3, modifyRule3));
        } else {
            setResultStartIp3('');
            setResultEndIp3('');
        }
    }, [inputStartIp3, inputEndIp3, modifyRule3, inputType3]);

    // Auto-calculate result for 4th Octet
    useEffect(() => {
        if (inputType4 === CstDef.INPUT_FIXED || inputType4 === CstDef.INPUT_NETWORK) {
            setResultStartIp4(calculateResult(inputStartIp4, modifyRule4));
            setResultEndIp4('');
        } else if (inputType4 === CstDef.INPUT_RANGE) {
            setResultStartIp4(calculateResult(inputStartIp4, modifyRule4));
            setResultEndIp4(calculateResult(inputEndIp4, modifyRule4));
        } else {
            setResultStartIp4('');
            setResultEndIp4('');
        }
    }, [inputStartIp4, inputEndIp4, modifyRule4, inputType4]);

    useEffect(() => {
        if (editStatus === true && editRule) {
            setPolicyName(editRule.rule_name || '');
            setDescriptions(editRule.description || '');
            if (editRule.octets && Array.isArray(editRule.octets)) {
                editRule.octets.forEach(octet => {
                    if (octet.seq === 1) {
                        setOctetValue1(octetData.find(item => item.Name === octet.octet_name)?.Value || 0);
                        setInputType1(octet.input_type || 0);
                        setInputStartIp1(octet.start_val !== null ? String(octet.start_val) : '');
                        setInputEndIp1(octet.end_val !== null ? String(octet.end_val) : '');
                        setModifyRule1(octet.formula !== null ? String(octet.formula) : '');
                    } else if (octet.seq === 2) {
                        setOctetValue2(octetData.find(item => item.Name === octet.octet_name)?.Value || 0);
                        setInputType2(octet.input_type || 0);
                        setInputStartIp2(octet.start_val !== null ? String(octet.start_val) : '');
                        setInputEndIp2(octet.end_val !== null ? String(octet.end_val) : '');
                        setModifyRule2(octet.formula !== null ? String(octet.formula) : '');
                    } else if (octet.seq === 3) {
                        setOctetValue3(octetData.find(item => item.Name === octet.octet_name)?.Value || 0);
                        setInputType3(octet.input_type || 0);
                        setInputStartIp3(octet.start_val !== null ? String(octet.start_val) : '');
                        setInputEndIp3(octet.end_val !== null ? String(octet.end_val) : '');
                        setModifyRule3(octet.formula !== null ? String(octet.formula) : '');
                    } else if (octet.seq === 4) {
                        setOctetValue4(octetData.find(item => item.Name === octet.octet_name)?.Value || 0);
                        setInputType4(octet.input_type || 0);
                        setInputStartIp4(octet.start_val !== null ? String(octet.start_val) : '');
                        setInputEndIp4(octet.end_val !== null ? String(octet.end_val) : '');
                        setModifyRule4(octet.formula !== null ? String(octet.formula) : '');
                    } else if (octet.seq === 5) {
                        setInputPrefix(octet.start_val !== null ? String(octet.start_val) : '');
                    }
                });
            }
            setPassName(true);
            setPassOctet1(true);
            setPassOctet2(true);
            setPassOctet3(true);
            setPassOctet4(true);
        }
    }, [editStatus, editRule, octetData]);

    useEffect(() => {
        if (show) {
            getAllLocation();
        }
    }, [show]);

    return (
        <Modal
            open={show}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Box sx={style}>
                {/* 헤더 */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'left',
                    alignItems: 'center',
                    backgroundColor: '#171C61',
                    color: 'white',
                    borderRadius: '7px 7px 0 0',
                    height: '60px',
                    flexShrink: 0,
                }}>
                    <div style={{margin: '15px', marginLeft: '15px', fontSize: '20px', fontWeight: '500'}}>
                        {editStatus === true ? 'Edit Addressing Rule Policy' : 'New Addressing Rule Policy'}
                    </div>
                </div>

                {/* 스크롤 가능한 컨텐츠 영역 */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '10px 20px',
                    boxSizing: 'border-box',
                    flex: 1,
                    overflow: 'auto',
                    minHeight: 0,
                }}>
                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-end', fontSize:'15px', paddingBottom: '10px', boxSizing: 'border-box'}}>
                        <div style={{minWidth:'130px',fontSize:'14px', paddingBottom:'4px'}}>Rule Set Name</div>
                        <FormControl sx={{ flex: 1}}>
                            <TextField
                                id='policyName'
                                variant="standard"
                                onChange={handleChange}
                                value={policyName || ''}
                                autoComplete='off'
                                sx={{
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-input': {
                                        padding: '0px 3px',
                                        height: '30px',
                                        fontSize: '14px',
                                    },
                                    '& .MuiInput-underline:after': {
                                        borderBottom: '2px solid #171C61',
                                    },
                                    '& .MuiInput-underline.Mui-disabled:before': {
                                        borderBottom: '1px dashed #bdbdbd',
                                        borderBottomStyle: 'dashed',
                                    }
                                }}
                            />
                        </FormControl>
                    </Typography>

                    <div style={{marginTop: '10px', border: '1px solid #ddd', borderRadius: '4px'}}>
                        <Table sx={{ minWidth: 900 }} size="small">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                    <TableCell align="center" rowSpan={2} sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '120px', borderRight: '1px solid #ddd' }}>
                                        Classification<br/>(IPv4 Octet)
                                    </TableCell>
                                    <TableCell align="center" rowSpan={2} sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '120px', borderRight: '1px solid #ddd' }}>
                                        Octet Name<br/>(Location TAG)
                                    </TableCell>
                                    <TableCell align="center" rowSpan={2} sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '100px', borderRight: '1px solid #ddd' }}>
                                        Input Type
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '200px', borderRight: '1px solid #ddd' }} colSpan={2}>
                                        Input Data
                                    </TableCell>
                                    <TableCell align="center" rowSpan={2} sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '100px', borderRight: '1px solid #ddd' }}>
                                        Modify Rule
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '13px', padding: '8px', minWidth: '200px' }} colSpan={2}>
                                        Result (A.B.C.D)
                                    </TableCell>
                                </TableRow>
                                <TableRow sx={{ backgroundColor: '#fafafa' }}>
                                    <TableCell align="center" sx={{ fontSize: '12px', padding: '4px', borderRight: '1px solid #e0e0e0', fontWeight: '500' }}>START_IP</TableCell>
                                    <TableCell align="center" sx={{ fontSize: '12px', padding: '4px', borderRight: '1px solid #ddd', fontWeight: '500' }}>END_IP</TableCell>
                                    <TableCell align="center" sx={{ fontSize: '12px', padding: '4px', borderRight: '1px solid #e0e0e0', fontWeight: '500' }}>START_IP</TableCell>
                                    <TableCell align="center" sx={{ fontSize: '12px', padding: '4px', fontWeight: '500' }}>END_IP</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {/* 1st Octet Row */}
                                <TableRow>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd' }}>1st Octet (A.x.x.x)</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="octet_1"
                                            id="octet_1"
                                            name="octet_1"
                                            value={octetData.length > 0 ? octetValue1 : ''}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {octetData.map((item, index) => (
                                                <MenuItem key={index} value={item.Value} sx={{ fontSize: '13px' }}>
                                                    {item.Name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="input_type_1"
                                            id="input_type_1"
                                            name="input_type_1"
                                            value={inputType1 || 0}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {SelOpt.SelectInputOption.map((item, index) => (
                                                <MenuItem key={index} value={item.value} sx={{ fontSize: '13px' }}>
                                                    {item.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='inputStartIp_1'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputStartIp1 || ''}
                                            autoComplete='off'
                                            disabled={inputType1 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='inputEndIp_1'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputEndIp1 || ''}
                                            autoComplete='off'
                                            disabled={inputType1 === 0 || inputType1 === CstDef.INPUT_FIXED || inputType1 === CstDef.INPUT_NETWORK}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: (inputType1 === 0 || inputType1 === CstDef.INPUT_FIXED || inputType1 === CstDef.INPUT_NETWORK) ? '#fafafa' : 'transparent' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='modifyRule_1'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={modifyRule1 || ''}
                                            autoComplete='off'
                                            disabled={inputType1 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='resultStartIp_1'
                                            variant="outlined"
                                            value={resultStartIp1 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px' }}>
                                        <TextField
                                            id='resultEndIp_1'
                                            variant="outlined"
                                            value={resultEndIp1 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                </TableRow>

                                {/* 2nd Octet Row */}
                                <TableRow>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd' }}>2nd Octet (x.B.x.x)</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="octet_2"
                                            id="octet_2"
                                            name="octet_2"
                                            value={octetData.length > 0 ? octetValue2 : ''}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {octetData.map((item, index) => (
                                                <MenuItem key={index} value={item.Value} sx={{ fontSize: '13px' }}>
                                                    {item.Name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="input_type_2"
                                            id="input_type_2"
                                            name="input_type_2"
                                            value={inputType2 || 0}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {SelOpt.SelectInputOption.map((item, index) => (
                                                <MenuItem key={index} value={item.value} sx={{ fontSize: '13px' }}>
                                                    {item.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='inputStartIp_2'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputStartIp2 || ''}
                                            autoComplete='off'
                                            disabled={inputType2 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='inputEndIp_2'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputEndIp2 || ''}
                                            autoComplete='off'
                                            disabled={inputType2 === 0 || inputType2 === CstDef.INPUT_FIXED || inputType2 === CstDef.INPUT_NETWORK}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: (inputType2 === 0 || inputType2 === CstDef.INPUT_FIXED || inputType2 === CstDef.INPUT_NETWORK) ? '#fafafa' : 'transparent' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='modifyRule_2'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={modifyRule2 || ''}
                                            autoComplete='off'
                                            disabled={inputType2 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='resultStartIp_2'
                                            variant="outlined"
                                            value={resultStartIp2 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px' }}>
                                        <TextField
                                            id='resultEndIp_2'
                                            variant="outlined"
                                            value={resultEndIp2 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                </TableRow>

                                {/* 3rd Octet Row */}
                                <TableRow>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd' }}>3rd Octet (x.x.C.x)</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="octet_3"
                                            id="octet_3"
                                            name="octet_3"
                                            value={octetData.length > 0 ? octetValue3 : ''}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {octetData.map((item, index) => (
                                                <MenuItem key={index} value={item.Value} sx={{ fontSize: '13px' }}>
                                                    {item.Name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="input_type_3"
                                            id="input_type_3"
                                            name="input_type_3"
                                            value={inputType3 || 0}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {SelOpt.SelectInputOption.map((item, index) => (
                                                <MenuItem key={index} value={item.value} sx={{ fontSize: '13px' }}>
                                                    {item.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='inputStartIp_3'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputStartIp3 || ''}
                                            autoComplete='off'
                                            disabled={inputType3 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='inputEndIp_3'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputEndIp3 || ''}
                                            autoComplete='off'
                                            disabled={inputType3 === 0 || inputType3 === CstDef.INPUT_FIXED || inputType3 === CstDef.INPUT_NETWORK}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: (inputType3 === 0 || inputType3 === CstDef.INPUT_FIXED || inputType3 === CstDef.INPUT_NETWORK) ? '#fafafa' : 'transparent' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='modifyRule_3'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={modifyRule3 || ''}
                                            autoComplete='off'
                                            disabled={inputType3 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='resultStartIp_3'
                                            variant="outlined"
                                            value={resultStartIp3 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px' }}>
                                        <TextField
                                            id='resultEndIp_3'
                                            variant="outlined"
                                            value={resultEndIp3 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                </TableRow>

                                {/* 4th Octet Row */}
                                <TableRow>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd' }}>4th Octet (x.x.x.D)</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="octet_4"
                                            id="octet_4"
                                            name="octet_4"
                                            value={octetData.length > 0 ? octetValue4 : ''}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {octetData.map((item, index) => (
                                                <MenuItem key={index} value={item.Value} sx={{ fontSize: '13px' }}>
                                                    {item.Name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            labelId="input_type_4"
                                            id="input_type_4"
                                            name="input_type_4"
                                            value={inputType4 || 0}
                                            onChange={handleSelectChange}
                                            autoComplete='off'
                                            fullWidth
                                            sx={{
                                                height: '38px',
                                                fontSize: '13px',
                                                '.MuiSelect-select': {
                                                    padding: '8px',
                                                }
                                            }}
                                        >
                                            {SelOpt.SelectInputOption.map((item, index) => (
                                                <MenuItem key={index} value={item.value} sx={{ fontSize: '13px' }}>
                                                    {item.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='inputStartIp_4'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputStartIp4 || ''}
                                            autoComplete='off'
                                            disabled={inputType4 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='inputEndIp_4'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputEndIp4 || ''}
                                            autoComplete='off'
                                            disabled={inputType4 === 0 || inputType4 === CstDef.INPUT_FIXED || inputType4 === CstDef.INPUT_NETWORK}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: (inputType4 === 0 || inputType4 === CstDef.INPUT_FIXED || inputType4 === CstDef.INPUT_NETWORK) ? '#fafafa' : 'transparent' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField
                                            id='modifyRule_4'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={modifyRule4 || ''}
                                            autoComplete='off'
                                            disabled={inputType4 === 0}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField
                                            id='resultStartIp_4'
                                            variant="outlined"
                                            value={resultStartIp4 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px' }}>
                                        <TextField
                                            id='resultEndIp_4'
                                            variant="outlined"
                                            value={resultEndIp4 || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                </TableRow>

                                {/* Prefix Row */}
                                <TableRow>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd', borderBottom: 'none' }}>Prefix (S/M)</TableCell>
                                    <TableCell align="center" sx={{ padding: '8px', borderRight: '1px solid #ddd', fontSize: '13px', color: '#888', borderBottom: 'none' }}>Prefix</TableCell>
                                    <TableCell align="center" sx={{ padding: '8px', borderRight: '1px solid #ddd', fontSize: '13px', color: '#888', borderBottom: 'none' }}>Fixed</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0', borderBottom: 'none' }}>
                                        <TextField
                                            id='inputPrefix'
                                            variant="outlined"
                                            onChange={handleChange}
                                            value={inputPrefix || ''}
                                            autoComplete='off'
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }}
                                        />
                                    </TableCell>
                                    <TableCell align="center" sx={{ padding: '8px', borderRight: '1px solid #ddd', fontSize: '13px', color: '#888', borderBottom: 'none' }}>none</TableCell>
                                    <TableCell align="center" sx={{ padding: '8px', borderRight: '1px solid #ddd', fontSize: '13px', color: '#888', borderBottom: 'none' }}>0</TableCell>
                                    <TableCell sx={{ padding: '8px', borderBottom: 'none' }}>
                                        <TextField
                                            id='resultPrefix'
                                            variant="outlined"
                                            value={inputPrefix || ''}
                                            autoComplete='off'
                                            inputProps={{ readOnly: true }}
                                            size="small"
                                            fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }}
                                        />
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', fontSize:'15px', paddingTop: '15px', paddingBottom: '10px', boxSizing: 'border-box'}}>
                        <div style={{minWidth:'130px',fontSize:'14px', paddingTop:'6px'}}>Descriptions</div>
                        <FormControl sx={{ flex: 1}}>
                            <TextField
                                id='descriptions'
                                variant="standard"
                                onChange={handleChange}
                                value={descriptions || ''}
                                autoComplete='off'
                                sx={{
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        fontSize: '14px',
                                    },
                                    '& .MuiInputBase-input': {
                                        fontSize: '14px',
                                    }
                                }}
                            />
                        </FormControl>
                    </Typography>

                    <Divider sx={{margin:'15px 0px'}}/>
                    <div>
                        <div style={{fontSize:'17px', color:'#3F51B5', fontWeight:'500', marginBottom:'5px'}}>
                            ** NOTICE
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Classification : IPv4 주소의 각 Octet 구분
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Octet Name : Location Tag 선택
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Input Type : 입력값의 형태 선택 (Fixed, Range, Network Address) 
                        </div>
                        <div style={{marginLeft:'25px', fontSize:'11px', color:'#333', paddingBottom:'2px'}}>
                            · Fixed : 고정된 값 입력 (ex : 10)
                        </div>
                        <div style={{marginLeft:'25px', fontSize:'11px', color:'#333', paddingBottom:'2px'}}>
                            · Range : 범위 값 입력 (ex : 1~100)
                        </div>
                        <div style={{marginLeft:'25px', fontSize:'11px', color:'#333', paddingBottom:'2px'}}>
                            · Network Address : Prefix에 맞는 네트워크 주소 입력
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Input Data : START_IP / END_IP 각각 입력
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Modify Rule : 계산식 입력 (ex: -1200, +10, x2, /3)
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Result (A.B.C.D) : START_IP / END_IP 결과값 자동 계산
                        </div>
                        <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>
                            - Descriptions : 규칙에 대한 설명 입력
                        </div>
                    </div>
                </div> 

                {/* 하단 버튼 영역 */}
                <div style={{display:'flex', justifyContent:'center', alignItems:'center', margin:'0px 0px 10px', paddingTop:'10px',
                    borderTop: '1px solid #E8E8E8', flexShrink: 0
                }}>
                    <Button variant="contained" onClick={handleCancelButton} sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>취소</Button>
                    <Button
                        variant="contained"
                        onClick={clearData}
                        sx={{marginLeft: '20px',  backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        초기화
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleApplyButton}
                        disabled={!(passName && passOctet1 && passOctet2 && passOctet3 && passOctet4 && passPrefix)}
                        sx={{marginLeft: '20px',  backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                    >
                        확인
                    </Button>
                </div>

                <BulkCmdList show={ModalBulkCmd} onHide={cmdListClose} data={cmdData} />
                <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage} />
            </Box>
        </Modal>
    );
}

export default EditAddressConvertRule;
