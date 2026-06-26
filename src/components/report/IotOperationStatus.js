import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickersDay } from '@mui/x-date-pickers/PickersDay/PickersDay';
import { resetSearchInfo } from '../log/admin/HisAdminCommon';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportDvcStsCmd from '../bulk_cmd/convert/report/ConvertReportIotDeviceStatusCmd';
import React, { useContext, useEffect, useRef, useState } from 'react';

const defaultChartOptions = {
    chart: {
        toolbar: { show: false },
        height: 220,
        type: 'line',
        background: '#eeeeee',
    },
    stroke: {
        width: 2,
        curve: 'smooth',
    },
    dataLabels: { enabled: false },
    series: [],
    colors: [
        '#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe',
        '#008080', '#e6beff', '#9a6324', '#fffac8', '#800000', '#aaffc3', '#808000', '#ffd8b1', '#000075', '#808080',
        '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#800080', '#ff1493', '#00ced1', '#ff8c00',
        '#8b0000', '#2e8b57', '#4682b4', '#20b2aa', '#daa520', '#7fff00', '#dc143c', '#1e90ff', '#32cd32', '#ff4500'
    ],
    xaxis: {
        categories: [],
    },
    yaxis: {
        show: true,
        labels: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
    },
    legend: {
        position: 'top',
        floating: true,
        offsetY: 0,
        offsetX: 0,
    },
    markers: { size: 3 },
    grid: {
        padding: {
            left: 30,
            right: 30,
        },
    },
    tooltip: {
        y: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
    },
};

const IotOperationStatus = ({printRef, chartInstRef}) => {
    const { dateFrom, dateTo } = resetSearchInfo();
    const chartRef = useRef(null);
    const [chartOptions, setChartOptions] = useState(defaultChartOptions);
    const [dvcgData, setDvcgData] = useState([]);
    const [iotData, setIotData] = useState([]);
    const [startDay, setStartDay] = useState(dateFrom ? dayjs(dateFrom) : null);
    const [endDay, setEndDay] = useState(dateTo ? dayjs(dateTo) : null);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const setDefaultChart = () => {
        setChartOptions(defaultChartOptions);
    };

    const handleDateChange = (newValue, id) => {
        if (id === 'start') {
            setStartDay(newValue);
        } else if (id === 'end') {
            setEndDay(newValue);
        }
    };

    const handleClear = (id, onClear) => {
        onClear();
        if (id === 'start') {
            setStartDay(null);
        } else if (id === 'end') {
            setEndDay(null);
        }

    };

    const handleToday = (id) => {
        const today = dayjs();
        if (id === 'start') {
            setStartDay(today);
        } else if (id === 'end') {
            setEndDay(today);
        }
    };

    const makeReportData = async () => {
        let searchInfo = {
            dateFrom: startDay ? startDay.format('YYYY-MM-DD') : '',
            dateTo: endDay ? endDay.format('YYYY-MM-DD') : ''
        };

        unsetChart();
        await getDvcgData();
        await onLogChart(searchInfo);
    }

    const unsetChart = () => {
        if (chartInstRef.current) {
            chartInstRef.current.destroy();
            chartInstRef.current = null;
        }
        setChartRendered(false);
    };

    const getDvcgData = async () => {
        let cmd = CvtReportDvcStsCmd.getReportIotStatusToBulkCmd('TOTAL', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateDvcgShowData(ret.data);
    }

    const updateDvcgShowData = (data) => {
        let dummyDvcgData = [];
        let dummyIotData = [];
        
        if (data == null) {
            setDvcgData(dummyDvcgData);
            setIotData(dummyIotData);
            return;
        }

        dummyDvcgData.push(
            buildShowDvcg('Total', data.total)
        )

        //dvcg
        if (data.device_group_list !== null && data.device_group_list.length > 0) {
            for (let dvcg of data.device_group_list) {
                let temp = buildShowDvcg(dvcg.name, dvcg);
                dummyDvcgData.push(temp);
            }
        }

        //iot
        if (data.idevice_down_list !== null && data.idevice_down_list.length > 0) {
            for (let iot of data.idevice_down_list) {
                let temp = buildShowIotDown(iot);
                dummyIotData.push(temp);
            }
        }

        setDvcgData(dummyDvcgData);
        console.log('dummyDvcgData', dummyDvcgData);
        setIotData(dummyIotData);
        console.log('dummyIotData', dummyIotData);
    }

    const onLogChart = async (searchInfo) => {
        let cmd = CvtReportDvcStsCmd.getReportIotStatusToBulkCmd('CHART', searchInfo);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateChartShowData(ret.data);
        renderChart();
    }

    const updateChartShowData = (recvData) => {
        let yshow = false;
        let data_list = [];

        if (recvData != null) {
            yshow = true;
            data_list = recvData;
        }

        setChartXnY(yshow, data_list);
    }

    const setChartXnY = (yshow, data_list) => {
        let options = { ...chartOptions };

        let date = buildShowChartDate(data_list);
        options.xaxis = options.xaxis || {};
        options.xaxis.categories = Array.isArray(date) ? date : [];

        let series = buildShowChartSeries(data_list);
        options.series = Array.isArray(series) ? series : [];

        // 동적 높이 계산: series(legend 항목) 개수에 따라 전체 차트 높이 조정
        const minHeight = 220; // 최소 높이
        const heightPerSeries = 20; // 각 시리즈(legend)당 추가 높이
        const calculatedHeight = Math.max(minHeight, minHeight + (series.length * heightPerSeries));
        
        options.chart = options.chart || {};
        options.chart.height = calculatedHeight; // 차트 전체 높이 설정

        setChartOptions(options);
    };

    const renderChart = () => {
        setChartRendered(true);
        const options = { ...chartOptions };

        // series와 xaxis.categories가 항상 배열인지 확인
        if (!Array.isArray(options.series)) options.series = [];
        if (!options.xaxis) options.xaxis = {};
        if (!Array.isArray(options.xaxis.categories)) options.xaxis.categories = [];

        if (chartInstRef.current) {
            chartInstRef.current.destroy();
        }
        chartInstRef.current = new ApexCharts(chartRef.current, options);
        chartInstRef.current.render();
    }


    const buildShowDvcg = (name, info) => {
        let temp = {};
        temp.name = name;
        temp.iot_total =
            Number(info.alive_count) +
            Number(info.dead_count) +
            Number(info.no_monitoring_count);
        temp.iot_alive_cnt = info.alive_count;
        temp.iot_dead_cnt = info.dead_count;
        temp.iot_nomon_cnt = info.no_monitoring_count;
        return temp;
    }

    const buildShowIotDown = (iot) => {
        let stsStr = '';
        let rsnStr = '';
        if (iot.monitoring !== CstDef.STS_IOT_MON) {
            stsStr = 'No_MON';
        } else if (iot.alive !== CstDef.STS_SYS_ON) {
            stsStr = 'DEAD';
            if (iot.reason === 1) {
                rsnStr = 'PGW OFF';
            } else if (iot.reason === 2) {
                rsnStr = 'No Response';
            }
        }

        let temp = {};
        temp.name = iot.name;
        temp.ip = iot.ip;
        temp.status = stsStr;
        temp.reason = rsnStr;
        temp.last_rsp_time = iot.last_rsp_time;
        temp.connected_dvc = iot.connected_device;
        return temp;
    }

    const buildShowChartDate = (data_list) => {
        let date = [];
        if (data_list.length > 0) {
            for (let data of data_list) {
            date.push(data.date);
            }
        }

        return date;
    }

    const buildShowChartSeries = (data_list) => {
        let series = [];
        if (data_list.length === 0) {
            return series;
        }
        // pgwg
        for (let data of data_list) {
            if (data.idevice_count.length === 0) {
            continue;
            }
            for (let dvcg of data.idevice_count) {
            let exist = false;
            for (let item of series) {
                if (dvcg.name === item.name) {
                exist = true;
                }
            }
            if (exist === false) {
                series.push({
                name: dvcg.name,
                data: Array.from({ length: data_list.length }, () => 0),
                });
            }
            }
        }
        // data
        for (let idx = 0; idx < data_list.length; idx++) {
            // series index is idx
            for (let dvcg of data_list[idx].idevice_count) {
                for (let item of series) {
                    if (dvcg.name === item.name) {
                        item.data[idx] = dvcg.cnt;
                    }
                }
            }
        }
        return series;
    }

    useEffect(() => {
        setDefaultChart();
    }, []);

    useEffect(() => {
        // series에 데이터가 있을 때만 차트 생성
        if (chartRendered === true && chartOptions) {
            renderChart();
        } else {
            unsetChart();
        }
    }, [chartOptions, chartRendered]);

    useEffect(() => {
        if (startDay && endDay && endDay.isBefore(startDay, 'day')) {
            showSnackbar('시작일이 종료일보다 늦습니다.', 'warning');
            setEndDay(null);
        }
    }, [startDay, endDay, showSnackbar]);

    return (
        <div style={{ padding:'16px' }}>
            <div style={{ width: "1000px", whiteSpace: 'nowrap', height:'auto' }}>
                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '15px' }}>
                        <div>
                            기간 : &nbsp;&nbsp;
                        </div>
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={startDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'start')}
                                    format="YYYY-MM-DD"
                                    placeholder="연도-월-일"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('start', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('start')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                            &nbsp;&nbsp;~&nbsp;&nbsp;
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={endDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'end')}
                                    format="YYYY-MM-DD"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('end', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('end')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </LocalizationProvider>
                        &nbsp;&nbsp;
                        <Button 
                            variant="contained"
                            onClick={makeReportData}
                            sx={{ ml: 1, minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                        >
                            <EditNoteIcon /> 작성
                        </Button>
                    </div>
                    <Divider />
                    <div style={{ padding: '16px', minHeight: 'calc(100vh - 120px)', height:'auto' }}>
                        <div style={{ padding: '24px' }}>
                            <Card sx={{ border: '1px solid #E0E0E0', borderRadius: '8px', boxShadow: 'none' }}>
                                <CardContent ref={printRef}>
                                    <Typography id="reportHeader" sx={{ fontSize: 14, fontWeight: 'bold', backgroundColor:'#171C61', color:'#FFFFFF', padding:'8px 12px' }}>
                                        <div>
                                            작성 대상 : IoT Device(Client) 운영 현황
                                        </div>
                                        <div>
                                            대상 기간 : {startDay ? startDay.format('YYYY-MM-DD') : ''} ~ {endDay ? endDay.format('YYYY-MM-DD') : ''}
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="iotLineChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: 'auto', padding: '8px 12px' }}>
                                        <div style={{ marginBottom: 24 }}>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>P-GW Group 현황</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell rowSpan={2} align="left">P-GW Group Name</TableCell>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc' }}>총 수량</TableCell>
                                                        <TableCell colSpan={3} align="center" sx={{ borderLeft: '1px solid #ccc' }}>통신현황</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>ON</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>OFF</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>No_MON</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {dvcgData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_total}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_alive_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_dead_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_nomon_cnt}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                        {/* IoT Dead Status Lists */}
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>IoT Dead Status Lists</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Name</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>IP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Status</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Reason</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Last Response</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>연동위치</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {iotData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.ip}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.status}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.reason}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.last_rsp_time}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.connected_dvc}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </Card>        
            </div>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IotOperationStatus;
