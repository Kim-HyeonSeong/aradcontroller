import { Box, Button, Divider, FormControl, MenuItem, Modal, Select, TextField, Typography, Table, TableHead, TableBody, TableRow, TableCell, Accordion, AccordionSummary, AccordionDetails, IconButton } from '@mui/material';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import UnfoldLessIcon from '@mui/icons-material/UnfoldLess';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { v4 as uuidv4 } from 'uuid';
import BulkCmdList from '../../../../bulk_cmd/BulkCmdList';
import SesstionError from '../../../../cards/SesstionError';
import { applyCmd } from '../../../../bulk_cmd/api/ApplyCmdList';
import * as CstDef from '../../../../../commons/CstDef';
import * as SelOpt from '../../../../../commons/SelectOption';
import * as CvtSysSetCmd from '../../../../bulk_cmd/convert/sysset/ConvertSystemSettingCmd';

const OCTET_LABELS = [
    '1st Octet (A.x.x.x)',
    '2nd Octet (x.B.x.x)',
    '3rd Octet (x.x.C.x)',
    '4th Octet (x.x.x.D)',
];

const calculateResult = (inputValue, modifyRule) => {
    if (!inputValue || inputValue === '' || !modifyRule || modifyRule.trim() === '') {
        return inputValue || '';
    }
    try {
        const input = parseFloat(inputValue);
        if (isNaN(input)) return inputValue;
        const rawStr = String(modifyRule).trim();
        if (rawStr === '0' || rawStr === '') return input;
        let formulaStr = rawStr.replace(/[x\u00d7]/g, '*').replace(/\u00f7/g, '/');
        // 순수 숫자로 시작하면 덧셈 연산자 추가 (예: "10" → "+10")
        if (/^\d/.test(formulaStr)) formulaStr = '+' + formulaStr;
        const expr = String(input) + formulaStr;
        if (!/^[\d+\-*/().  ]+$/.test(expr)) return null;
        let pos = 0;
        const peek = () => expr[pos];
        const next = () => expr[pos++];
        const parseNumber = () => {
            let numStr = '';
            while (pos < expr.length && (expr[pos] >= '0' && expr[pos] <= '9' || expr[pos] === '.')) {
                numStr += next();
            }
            return parseFloat(numStr);
        };
        const parseFactor = () => {
            if (peek() === '(') { next(); const val = parseExpr(); next(); return val; }
            if (peek() === '-') { next(); return -parseFactor(); }
            if (peek() === '+') { next(); return parseFactor(); }
            return parseNumber();
        };
        const parseTerm = () => {
            let val = parseFactor();
            while (pos < expr.length && (peek() === '*' || peek() === '/')) {
                const op = next();
                const right = parseFactor();
                if (op === '*') val *= right; else val /= right;
            }
            return val;
        };
        const parseExpr = () => {
            let val = parseTerm();
            while (pos < expr.length && (peek() === '+' || peek() === '-')) {
                const op = next();
                const right = parseTerm();
                if (op === '+') val += right; else val -= right;
            }
            return val;
        };
        const result = parseExpr();
        return Number.isInteger(result) ? result : Math.round(result);
    } catch (e) {
        return null;
    }
};

const isValidIpOctet = (value) => {
    if (!value || value === '') return false;
    const num = parseInt(value);
    return !isNaN(num) && num >= 0 && num <= 255;
};

const createEmptyRule = () => ({
    id: uuidv4(),
    editId: null,
    ruleName: '',
    ruleDescription: '',
    expanded: true,
    octets: [0, 1, 2, 3].map(i => ({
        seq: i + 1,
        octetValue: 0,
        inputType: 0,
        inputStartIp: '',
        inputEndIp: '',
        modifyRule: '',
    })),
    inputPrefix: '',
});

const computeOctetResults = (octet) => {
    const { inputType, inputStartIp, inputEndIp, modifyRule: mr } = octet;
    let resultStartIp = '';
    let resultEndIp = '';
    if (inputType === CstDef.INPUT_FIXED || inputType === CstDef.INPUT_NETWORK) {
        resultStartIp = calculateResult(inputStartIp, mr);
    } else if (inputType === CstDef.INPUT_RANGE) {
        resultStartIp = calculateResult(inputStartIp, mr);
        resultEndIp = calculateResult(inputEndIp, mr);
    }
    return { resultStartIp: resultStartIp ?? '', resultEndIp: resultEndIp ?? '' };
};

const validateRule = (rule) => {
    const passName = rule.ruleName !== null && rule.ruleName.trim() !== '';
    // 최소 하나의 octet이 Input Type을 선택해야 함
    const hasInputType = rule.octets.some(o => o.inputType !== CstDef.INPUT_DEFAULT && o.inputType !== 0);
    const passOctets = rule.octets.every(o => {
        const { resultStartIp, resultEndIp } = computeOctetResults(o);
        if (o.inputType === CstDef.INPUT_DEFAULT || o.inputType === 0) return true;
        if (o.inputType === CstDef.INPUT_FIXED || o.inputType === CstDef.INPUT_NETWORK) return isValidIpOctet(resultStartIp);
        if (o.inputType === CstDef.INPUT_RANGE) return isValidIpOctet(resultStartIp) && isValidIpOctet(resultEndIp);
        return true;
    });
    let passPrefix = true;
    if (rule.inputPrefix && rule.inputPrefix !== '') {
        const num = parseInt(rule.inputPrefix);
        passPrefix = !isNaN(num) && num >= 0 && num <= 32;
    }
    return passName && hasInputType && passOctets && passPrefix;
};

// ---- Single Rule Form ----
const RuleForm = React.memo(({ rule, ruleIndex, octetData, onFieldChange }) => {
    const updateOctet = (octetIdx, field, value) => {
        const newOctets = rule.octets.map((o, i) => i === octetIdx ? { ...o, [field]: value } : o);
        onFieldChange(ruleIndex, 'octets', newOctets);
    };

    return (
        <div>
            <div style={{marginTop: '10px', border: '1px solid #ddd', borderRadius: '4px', overflowX: 'auto'}}>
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
                        {rule.octets.map((octet, idx) => {
                            const { resultStartIp, resultEndIp } = computeOctetResults(octet);
                            const isDisabled = octet.inputType === 0;
                            const isEndDisabled = isDisabled || octet.inputType === CstDef.INPUT_FIXED || octet.inputType === CstDef.INPUT_NETWORK;
                            return (
                                <TableRow key={idx}>
                                    <TableCell align="center" sx={{ fontSize: '13px', padding: '8px', borderRight: '1px solid #ddd' }}>{OCTET_LABELS[idx]}</TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            value={octetData.length > 0 ? octet.octetValue : ''}
                                            onChange={(e) => updateOctet(idx, 'octetValue', e.target.value)}
                                            fullWidth
                                            sx={{ height: '38px', fontSize: '13px', '.MuiSelect-select': { padding: '8px' } }}
                                        >
                                            {octetData.map((item, i) => (
                                                <MenuItem key={i} value={item.Value} sx={{ fontSize: '13px' }}>{item.Name}</MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <Select
                                            value={octet.inputType || 0}
                                            onChange={(e) => updateOctet(idx, 'inputType', e.target.value)}
                                            fullWidth
                                            sx={{ height: '38px', fontSize: '13px', '.MuiSelect-select': { padding: '8px' } }}
                                        >
                                            {SelOpt.SelectInputOption.map((item, i) => (
                                                <MenuItem key={i} value={item.value} sx={{ fontSize: '13px' }}>{item.label}</MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField variant="outlined" value={octet.inputStartIp || ''} onChange={(e) => updateOctet(idx, 'inputStartIp', e.target.value)}
                                            autoComplete='off' disabled={isDisabled} size="small" fullWidth sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }} />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField variant="outlined" value={octet.inputEndIp || ''} onChange={(e) => updateOctet(idx, 'inputEndIp', e.target.value)}
                                            autoComplete='off' disabled={isEndDisabled} size="small" fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: isEndDisabled ? '#fafafa' : 'transparent' } }} />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #ddd' }}>
                                        <TextField variant="outlined" value={octet.modifyRule || ''} onChange={(e) => updateOctet(idx, 'modifyRule', e.target.value)}
                                            autoComplete='off' disabled={isDisabled} size="small" fullWidth sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px' } }} />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px', borderRight: '1px solid #e0e0e0' }}>
                                        <TextField variant="outlined" value={resultStartIp ?? ''} slotProps={{ input: { readOnly: true } }} size="small" fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }} />
                                    </TableCell>
                                    <TableCell sx={{ padding: '8px' }}>
                                        <TextField variant="outlined" value={resultEndIp ?? ''} slotProps={{ input: { readOnly: true } }} size="small" fullWidth
                                            sx={{ '& .MuiInputBase-input': { fontSize: '13px', padding: '8px', backgroundColor: '#fafafa' } }} />
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', fontSize:'15px', paddingTop: '15px'}}>
                <div style={{minWidth:'130px', fontSize:'14px', paddingTop:'6px'}}>Description</div>
                <TextField variant="standard" value={rule.ruleDescription || ''} onChange={(e) => onFieldChange(ruleIndex, 'ruleDescription', e.target.value)}
                    autoComplete='off' fullWidth sx={{ '& .MuiInputBase-root': { fontSize: '14px' }, '& .MuiInputBase-input': { fontSize: '14px' }, '& .MuiInput-underline:after': { borderBottom: '2px solid #171C61' } }} />
            </Typography>
        </div>
    );
});

// ---- Main Component ----
const EditAddressConvertRule = ({ show, onHide, onRefresh, editRule, editStatus }) => {
    const [ruleSetName, setRuleSetName] = useState('');
    const [ruleSetDescription, setRuleSetDescription] = useState('');
    const [rules, setRules] = useState([]);
    const [octetData, setOctetData] = useState([]);
    const [allExpanded, setAllExpanded] = useState(true);
    const [noticeExpanded, setNoticeExpanded] = useState(false);
    const [editingNameIndex, setEditingNameIndex] = useState(null);

    const [ModalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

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

    const handleFieldChange = useCallback((ruleIndex, field, value) => {
        setRules(prev => prev.map((r, i) => i === ruleIndex ? { ...r, [field]: value } : r));
    }, []);

    const handleAddRule = () => {
        setRules(prev => [...prev, createEmptyRule()]);
    };

    const handleDeleteRule = (index) => {
        if (rules.length <= 1) return;
        setRules(prev => prev.filter((_, i) => i !== index));
    };

    const toggleAccordion = (index) => {
        setRules(prev => prev.map((r, i) => i === index ? { ...r, expanded: !r.expanded } : r));
    };

    const toggleExpandAll = () => {
        const newVal = !allExpanded;
        setAllExpanded(newVal);
        setRules(prev => prev.map(r => ({ ...r, expanded: newVal })));
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return;
        const items = Array.from(rules);
        const [reordered] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reordered);
        setRules(items);
    };

    const handleRuleNameClick = (e, index) => {
        e.stopPropagation();
        setEditingNameIndex(index);
    };

    const handleRuleNameChange = (index, value) => {
        handleFieldChange(index, 'ruleName', value);
    };

    const handleRuleNameBlur = () => {
        setEditingNameIndex(null);
    };

    const handleRuleNameKeyDown = (e) => {
        if (e.key === 'Enter') {
            setEditingNameIndex(null);
        }
    };

    const buildSendData = () => ({
        id: editStatus === true && editRule ? editRule.id : null,
        set_name: String(ruleSetName),
        description: String(ruleSetDescription),
        rules: rules.map((rule, index) => ({
            id: rule.editId || 0,
            //set_id: editStatus === true && editRule ? editRule.id : null,
            priority: index,
            rule_name: String(rule.ruleName),
            description: String(rule.ruleDescription || ''),
            octets: rule.octets.map(o => {
                const { resultStartIp, resultEndIp } = computeOctetResults(o);
                return {
                    seq: o.seq,
                    octet_name: String(octetData.find(item => item.Value === o.octetValue)?.Name || ''),
                    input_type: Number(o.inputType),
                    start_val: Number(o.inputStartIp) || 0,
                    end_val: o.inputEndIp === '' ? null : Number(o.inputEndIp),
                    formula: String(o.modifyRule || ''),
                    result_start: Number(resultStartIp) || 0,
                    result_end: resultEndIp === '' ? null : (Number(resultEndIp) || 0),
                };
            }),
        })),
    });

    const handleApplyButton = () => {
        let cmdList = [];
        const sendData = buildSendData();
        if (editStatus === true) {
            cmdList.push(CvtSysSetCmd.getSysSetAddressingRuleModifyToBulkCmd(sendData));
        } else {
            cmdList.push(CvtSysSetCmd.getSysSetAddressingRuleCreateToBulkCmd(sendData));
        }
        setCmdData(cmdList);
        setModalBulkCmd(true);
    };

    const clearData = () => {
        setCmdData([]);
        setErrorModal(false);
        setModalBulkCmd(false);
        setErrorMessage('');
        setRuleSetName('');
        setRuleSetDescription('');
        setRules([createEmptyRule()]);
        setAllExpanded(true);
        setEditingNameIndex(null);
    };

    const handleCancelButton = () => {
        onHide();
        onRefresh();
        clearData();
    };

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setCmdData([]);
        handleCancelButton();
    };

    const getAllLocation = async () => {
        let cmd = CvtSysSetCmd.getSysSetLocationTagToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        let octetList = [{ Name: '-', Value: 0 }];
        ret.data.forEach(item => { octetList.push({ Name: item.Name, Value: item.Id }); });
        setOctetData(octetList);
    };

    const passSetName = ruleSetName && ruleSetName.trim() !== '';
    const allValid = useMemo(() => passSetName && rules.length > 0 && rules.every(validateRule), [rules, passSetName]);

    useEffect(() => {
        if (show) {
            getAllLocation();
        }
    }, [show]);

    useEffect(() => {
        if (!show) return;
        if (editStatus === true && editRule && octetData.length > 0) {
            setRuleSetName(editRule.set_name || '');
            setRuleSetDescription(editRule.description || '');
            if (editRule.rules && Array.isArray(editRule.rules)) {
                const loadedRules = editRule.rules.map(rule => {
                    const r = createEmptyRule();
                    r.editId = rule.id;
                    r.ruleName = rule.rule_name || '';
                    r.ruleDescription = rule.description || '';
                    if (rule.octets && Array.isArray(rule.octets)) {
                        rule.octets.forEach(octet => {
                            if (octet.seq >= 1 && octet.seq <= 4) {
                                const idx = octet.seq - 1;
                                r.octets[idx].octetValue = octetData.find(item => item.Name === octet.octet_name)?.Value || 0;
                                r.octets[idx].inputType = octet.input_type || 0;
                                r.octets[idx].inputStartIp = octet.start_val !== null ? String(octet.start_val) : '';
                                r.octets[idx].inputEndIp = octet.end_val !== null ? String(octet.end_val) : '';
                                r.octets[idx].modifyRule = octet.formula !== null ? String(octet.formula) : '';
                            }
                        });
                    }
                    return r;
                });
                setRules(loadedRules);
            } else {
                setRules([createEmptyRule()]);
            }
        } else if (!editStatus) {
            setRules([createEmptyRule()]);
        }
    }, [editStatus, editRule, octetData, show]);

    return (
        <Modal
            open={show}
            aria-labelledby="modal-modal-title"
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
            <Box sx={style}>
                {/* Header */}
                <div style={{
                    display: 'flex', justifyContent: 'left', alignItems: 'center',
                    backgroundColor: '#171C61', color: 'white', borderRadius: '7px 7px 0 0',
                    height: '60px', flexShrink: 0, padding: '0 15px',
                }}>
                    <div style={{fontSize: '20px', fontWeight: '500'}}>
                        {editStatus === true ? 'Edit Addressing Rule Set' : 'New Addressing Rule Set'}
                    </div>
                </div>

                {/* Rule Set Name & Description */}
                <div style={{ padding: '15px 20px 5px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Rule Set Name</div>
                            <TextField
                                variant="standard"
                                value={ruleSetName || ''}
                                onChange={(e) => setRuleSetName(e.target.value)}
                                autoComplete='off'
                                fullWidth
                                sx={{
                                    '& .MuiInputBase-input': { fontSize: '14px', padding: '4px 0' },
                                    '& .MuiInput-underline:after': { borderBottom: '2px solid #171C61' },
                                }}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>Description</div>
                            <TextField
                                variant="standard"
                                value={ruleSetDescription || ''}
                                onChange={(e) => setRuleSetDescription(e.target.value)}
                                autoComplete='off'
                                fullWidth
                                sx={{
                                    '& .MuiInputBase-input': { fontSize: '14px', padding: '4px 0' },
                                    '& .MuiInput-underline:after': { borderBottom: '2px solid #171C61' },
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 20px', flexShrink: 0,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Typography sx={{ fontSize: '16px', fontWeight: 600 }}>
                            Rules ({rules.length})
                        </Typography>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <Button variant="outlined" size="small"
                            onClick={toggleExpandAll}
                            sx={{ fontSize: '12px', textTransform: 'none', color: '#333', borderColor: '#ccc', '&:hover': { borderColor: '#999' } }}>
                            {allExpanded ? 'Collapse all' : 'Expand all'}
                        </Button>
                        <Button variant="contained" size="small" startIcon={<AddIcon />}
                            onClick={handleAddRule}
                            sx={{ fontSize: '12px', textTransform: 'none', backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' } }}>
                            Add rule
                        </Button>
                    </div>
                </div>

                {/* Scrollable content */}
                <div style={{ flex: 1, overflow: 'auto', minHeight: 0, padding: '0 20px 10px' }}>
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId="rules-list">
                            {(provided) => (
                                <div ref={provided.innerRef} {...provided.droppableProps}>
                                    {rules.map((rule, index) => (
                                        <Draggable key={rule.id} draggableId={rule.id} index={index}>
                                            {(provided, snapshot) => (
                                                <div ref={provided.innerRef} {...provided.draggableProps}
                                                    style={{ ...provided.draggableProps.style, marginBottom: '8px' }}>
                                                    <Accordion
                                                        expanded={rule.expanded}
                                                        onChange={() => toggleAccordion(index)}
                                                        sx={{
                                                            boxShadow: snapshot.isDragging ? '0 4px 12px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.1)',
                                                            '&:before': { display: 'none' },
                                                            border: '1px solid #e0e0e0',
                                                            borderRadius: '4px !important',
                                                        }}
                                                    >
                                                        <AccordionSummary
                                                            expandIcon={<ExpandMoreIcon />}
                                                            sx={{
                                                                backgroundColor: '#f5f5f5',
                                                                minHeight: '40px !important',
                                                                '& .MuiAccordionSummary-content': { margin: '4px 0', alignItems: 'center' },
                                                            }}
                                                        >
                                                            <div {...provided.dragHandleProps}
                                                                style={{ display: 'flex', alignItems: 'center', marginRight: '8px', cursor: 'grab' }}
                                                                onClick={(e) => e.stopPropagation()}>
                                                                <DragIndicatorIcon sx={{ color: '#999', fontSize: '20px' }} />
                                                            </div>
                                                            <Typography sx={{ fontSize: '14px', fontWeight: 500, marginRight: '8px', color: '#555', minWidth: '20px' }}>
                                                                {index + 1}
                                                            </Typography>
                                                            {editingNameIndex === index ? (
                                                                <TextField
                                                                    value={rule.ruleName || ''}
                                                                    onChange={(e) => handleRuleNameChange(index, e.target.value)}
                                                                    onBlur={handleRuleNameBlur}
                                                                    onKeyDown={handleRuleNameKeyDown}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    autoFocus
                                                                    variant="standard"
                                                                    size="small"
                                                                    placeholder={`Rule ${index + 1}`}
                                                                    sx={{
                                                                        flex: 1,
                                                                        '& .MuiInputBase-input': { fontSize: '14px', fontWeight: 500, padding: '2px 4px' },
                                                                        '& .MuiInput-underline:after': { borderBottom: '2px solid #171C61' },
                                                                    }}
                                                                />
                                                            ) : (
                                                                <Typography
                                                                    onClick={(e) => handleRuleNameClick(e, index)}
                                                                    sx={{
                                                                        fontSize: '14px', fontWeight: 500, flex: 1, cursor: 'text',
                                                                        '&:hover': { color: '#3F51B5' },
                                                                    }}
                                                                >
                                                                    {rule.ruleName || `Rule ${index + 1} (untitled)`}
                                                                </Typography>
                                                            )}
                                                            {rules.length > 1 && (
                                                                <Button
                                                                    variant="outlined"
                                                                    size="small"
                                                                    startIcon={<DeleteOutlineIcon sx={{ fontSize: '16px' }} />}
                                                                    onClick={(e) => { e.stopPropagation(); handleDeleteRule(index); }}
                                                                    sx={{
                                                                        fontSize: '12px', textTransform: 'none', marginRight: '8px',
                                                                        color: '#666', borderColor: '#ccc',
                                                                        '&:hover': { borderColor: '#f44336', color: '#f44336' },
                                                                    }}
                                                                >
                                                                    Delete
                                                                </Button>
                                                            )}
                                                        </AccordionSummary>
                                                        <AccordionDetails sx={{ padding: '16px' }}>
                                                            <RuleForm
                                                                rule={rule}
                                                                ruleIndex={index}
                                                                octetData={octetData}
                                                                onFieldChange={handleFieldChange}
                                                            />
                                                        </AccordionDetails>
                                                    </Accordion>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>

                    {/* NOTICE - Independent Accordion */}
                    <Accordion
                        expanded={noticeExpanded}
                        onChange={() => setNoticeExpanded(!noticeExpanded)}
                        sx={{
                            marginTop: '8px',
                            width: '100%',
                            boxShadow: 'none',
                            '&:before': { display: 'none' },
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px !important',
                            overflow: 'hidden',
                        }}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon sx={{ color: '#FFFFFF' }} />}
                            sx={{
                                backgroundColor: '#3F51B5',
                                minHeight: '36px !important',
                                '& .MuiAccordionSummary-content': { margin: '4px 0' },
                            }}
                        >
                            <Typography sx={{ fontSize: '14px', fontWeight: 500, color: '#FFFFFF' }}>
                                ** NOTICE
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: '12px 16px' }}>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Classification : IPv4 주소의 각 Octet 구분</div>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Octet Name : Location Tag 선택</div>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Input Type : 입력값의 형태 선택 (Fixed, Range)</div>
                            <div style={{marginLeft:'25px', fontSize:'11px', color:'#333', paddingBottom:'2px'}}>· Fixed : 고정된 값 입력 (ex : 10)</div>
                            <div style={{marginLeft:'25px', fontSize:'11px', color:'#333', paddingBottom:'2px'}}>· Range : 범위 값 입력 (ex : 1~100)</div>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Input Data : START_IP / END_IP 각각 입력</div>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Modify Rule : 계산식 입력 (ex: -1200, +10, x2, /3, *5, /(10+2))</div>
                            <div style={{marginLeft:'10px', fontSize:'13px', color:'#333', paddingBottom:'2px'}}>- Result (A.B.C.D) : START_IP / END_IP 결과값 자동 계산</div>
                        </AccordionDetails>
                    </Accordion>
                </div>

                {/* Footer */}
                <div style={{
                    display:'flex', justifyContent:'center', alignItems:'center', padding: '10px 0',
                    borderTop: '1px solid #E8E8E8', flexShrink: 0, gap: '20px',
                }}>
                    <Button variant="contained" onClick={handleCancelButton}
                        sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}>
                        취소
                    </Button>
                    <Button variant="contained" onClick={clearData}
                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>
                        초기화
                    </Button>
                    <Button variant="contained" onClick={handleApplyButton} disabled={!allValid}
                        sx={{ backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}>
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
