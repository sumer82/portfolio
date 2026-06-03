/* -------------------------------------------------------------
 * 1. Palette Picker & Theme Management
 * ------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  const palettePickerBtn = document.querySelector('.palette-btn');
  const paletteDropdown = document.getElementById('palette-dropdown');
  const body = document.body;
  const currentDot = document.querySelector('.color-dot.current-color');
  const paletteLabel = document.querySelector('.palette-label');

  // Toggle dropdown
  if (palettePickerBtn) {
    palettePickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      paletteDropdown.classList.toggle('show');
    });
  }

  // Theme changing
  const dropdownItems = document.querySelectorAll('.dropdown-item');
  dropdownItems.forEach(item => {
    item.addEventListener('click', () => {
      dropdownItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const newTheme = item.getAttribute('data-theme');
      body.className = '';
      body.classList.add(newTheme);

      const previewColor = item.style.getPropertyValue('--accent-preview');
      if (currentDot) currentDot.style.backgroundColor = previewColor;
      if (paletteLabel) paletteLabel.textContent = item.textContent.trim().replace('✔', '');

      paletteDropdown.classList.remove('show');
    });
  });

  document.addEventListener('click', () => {
    if (paletteDropdown) paletteDropdown.classList.remove('show');
  });

  /* -------------------------------------------------------------
   * 2. Lab Tab Navigation
   * ------------------------------------------------------------- */
  const tabs = document.querySelectorAll('.lab-tab');
  const contents = document.querySelectorAll('.lab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      const targetId = `lab-${tab.getAttribute('data-tab')}`;
      document.getElementById(targetId).classList.add('active');

      // Initialize/Redraw specific simulations when their tabs become active
      const tabName = tab.getAttribute('data-tab');
      if (tabName === 'kafka') {
        initKafkaPipeline();
      } else if (tabName === 'sql') {
        initSqlOptimizer();
      } else if (tabName === 'concurrency') {
        initConcurrencySandbox();
      } else if (tabName === 'breaker') {
        initCircuitBreaker();
      }
    });
  });

  /* -------------------------------------------------------------
   * 3. Simulation 1: Kafka Event Pipeline
   * ------------------------------------------------------------- */
  let kafkaPartitions = 4;
  let kafkaConsumers = 4;
  let kafkaAnimInterval = null;
  let kafkaMessageId = 0;

  const kafkaPartitionsToggle = document.getElementById('kafka-partitions-toggle');
  const kafkaConsumersToggle = document.getElementById('kafka-consumers-toggle');
  const partitionLanesContainer = document.getElementById('partition-lanes');
  const consumersContainer = document.getElementById('consumers-box');
  const metricKafkaTps = document.getElementById('metric-kafka-tps');
  const metricKafkaLag = document.getElementById('metric-kafka-lag');
  const metricKafkaStatus = document.getElementById('metric-kafka-status');

  // Handle partition count toggle
  if (kafkaPartitionsToggle) {
    kafkaPartitionsToggle.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        kafkaPartitionsToggle.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        kafkaPartitions = parseInt(btn.getAttribute('data-val'));
        initKafkaPipeline();
      });
    });
  }

  // Handle consumer threads count toggle
  if (kafkaConsumersToggle) {
    kafkaConsumersToggle.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        kafkaConsumersToggle.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        kafkaConsumers = parseInt(btn.getAttribute('data-val'));
        initKafkaPipeline();
      });
    });
  }

  function initKafkaPipeline() {
    // Clear UI lanes & consumers
    partitionLanesContainer.innerHTML = '';
    consumersContainer.innerHTML = '';

    // Create partitions lanes
    for (let i = 0; i < kafkaPartitions; i++) {
      const lane = document.createElement('div');
      lane.className = 'partition-lane';
      lane.id = `kafka-lane-${i}`;
      lane.innerHTML = `<span class="lane-label">P-${i}</span>`;
      partitionLanesContainer.appendChild(lane);
    }

    // Create consumer thread boxes
    for (let i = 0; i < kafkaConsumers; i++) {
      const consumer = document.createElement('div');
      consumer.className = 'consumer-thread';
      consumer.id = `kafka-consumer-${i}`;
      consumer.innerHTML = `<span>Consumer C-${i}</span>`;
      consumersContainer.appendChild(consumer);
    }

    // Dynamically update metrics
    let tps = 240 * kafkaPartitions;
    let lag = Math.max(5, Math.round(180 / kafkaConsumers - (kafkaPartitions * 10)));
    let statusText = 'Balanced';
    let statusColor = 'var(--success-color)';

    if (kafkaConsumers < kafkaPartitions) {
      lag += 45;
      statusText = 'Consumer Starvation';
      statusColor = 'var(--error-color)';
    } else if (kafkaConsumers > kafkaPartitions) {
      tps = 200 * kafkaPartitions; // Idle threads consume CPU check overhead
      statusText = 'Idle Threads';
      statusColor = '#a07828';
    }

    metricKafkaTps.textContent = `${tps} TPS`;
    metricKafkaLag.textContent = `${lag} ms`;
    metricKafkaStatus.textContent = statusText;
    metricKafkaStatus.style.color = statusColor;

    // Start message flow animation
    if (kafkaAnimInterval) clearInterval(kafkaAnimInterval);

    kafkaAnimInterval = setInterval(() => {
      // Spawn a message dot
      spawnKafkaMessage();
    }, 450);
  }

  function spawnKafkaMessage() {
    if (!partitionLanesContainer || partitionLanesContainer.children.length === 0) return;

    // Choose target partition lane at random
    const laneIndex = Math.floor(Math.random() * kafkaPartitions);
    const targetLane = document.getElementById(`kafka-lane-${laneIndex}`);
    if (!targetLane) return;

    // Create message element
    const msg = document.createElement('div');
    msg.className = 'kafka-msg-dot';
    msg.id = `k-msg-${kafkaMessageId++}`;
    targetLane.appendChild(msg);

    // Animate message sliding across partition lane
    // Since partitions have dynamic width, we trigger translation using CSS Keyframes or animations.
    // In style.css we will define a sliding animation.
    setTimeout(() => {
      // Find consumer assigned to this partition
      // Simple round robin assignment simulation
      const consumerIndex = laneIndex % kafkaConsumers;
      const targetConsumer = document.getElementById(`kafka-consumer-${consumerIndex}`);

      if (targetConsumer) {
        // Highlight consumer node briefly
        targetConsumer.classList.add('consuming');
        setTimeout(() => targetConsumer.classList.remove('consuming'), 200);
      }

      // Delete message node after traversal
      if (msg.parentNode) msg.parentNode.removeChild(msg);
    }, 2800);
  }

  /* -------------------------------------------------------------
   * 4. Simulation 2: SQL Query Indexing
   * ------------------------------------------------------------- */
  const btnSqlIndex = document.getElementById('btn-sql-index');
  const btnSqlNoIndex = document.getElementById('btn-sql-noindex');
  const sqlExplainText = document.getElementById('sql-explain-text');
  const dbGrid = document.getElementById('db-visual-grid');
  const metricSqlTime = document.getElementById('metric-sql-time');
  const metricSqlRows = document.getElementById('metric-sql-rows');

  let useSqlIndex = true;
  let isSqlRunning = false;

  if (btnSqlIndex) {
    btnSqlIndex.addEventListener('click', () => {
      if (isSqlRunning) return;
      useSqlIndex = true;
      btnSqlNoIndex.classList.remove('active');
      btnSqlIndex.classList.add('active');
      runSqlSimulation();
    });
  }

  if (btnSqlNoIndex) {
    btnSqlNoIndex.addEventListener('click', () => {
      if (isSqlRunning) return;
      useSqlIndex = false;
      btnSqlIndex.classList.remove('active');
      btnSqlNoIndex.classList.add('active');
      runSqlSimulation();
    });
  }

  function initSqlOptimizer() {
    // Generate DB blocks grid
    dbGrid.innerHTML = '';
    for (let i = 0; i < 100; i++) {
      const block = document.createElement('div');
      block.className = 'db-block';
      dbGrid.appendChild(block);
    }

    // Set initial explaining text
    runSqlSimulation();
  }

  function runSqlSimulation() {
    isSqlRunning = true;

    // Clear block highlights
    const blocks = dbGrid.querySelectorAll('.db-block');
    blocks.forEach(b => {
      b.className = 'db-block';
    });

    sqlExplainText.textContent = 'Executing Query:\nSELECT * FROM transaction_ledger WHERE account_id = \'ACT-502\';\n\nQuery Planner: Planning execution...';
    metricSqlTime.textContent = '--';
    metricSqlRows.textContent = '--';

    setTimeout(() => {
      if (useSqlIndex) {
        // B-Tree Index Scan: Traverses tree nodes (Simulate by highlighting a few tree paths)
        // Light up 4 blocks representing index nodes, then final target block
        const targetBlocks = [8, 24, 52, 74];

        targetBlocks.forEach((index, i) => {
          setTimeout(() => {
            if (blocks[index]) {
              blocks[index].classList.add('index-node');
            }
          }, i * 150);
        });

        setTimeout(() => {
          // Highlight success
          if (blocks[74]) {
            blocks[74].className = 'db-block hit';
          }
          sqlExplainText.innerHTML = `EXPLAIN ANALYZE result:\n<span style="color:var(--success-color);">Index Scan using idx_account_id on transaction_ledger</span> (cost=0.42..8.44 rows=42 width=76)\n  Index Cond: (account_id = 'ACT-502')\n  p95 Execution Time: <span style="font-weight:bold;color:var(--success-color)">2.12 ms</span>\n  Data Blocks Read from Disk: 42 blocks`;
          metricSqlTime.textContent = '2.12 ms';
          metricSqlTime.style.color = 'var(--success-color)';
          metricSqlRows.textContent = '42 blocks';
          isSqlRunning = false;
        }, 600);

      } else {
        // Sequential Scan: highlights every single block one by one to show disk scan delay
        let index = 0;

        function scanNext() {
          if (index < blocks.length) {
            if (blocks[index]) {
              blocks[index].classList.add('scanning');
            }
            index++;
            setTimeout(scanNext, 20);
          } else {
            // Find targets at the end
            blocks.forEach((b, i) => {
              if (i === 74) {
                b.className = 'db-block hit';
              }
            });
            sqlExplainText.innerHTML = `EXPLAIN ANALYZE result:\n<span style="color:var(--error-color);">Seq Scan on transaction_ledger</span> (cost=0.00..21340.00 rows=1000000 width=76)\n  Filter: (account_id = 'ACT-502')\n  Rows Removed by Filter: 999,958\n  p95 Execution Time: <span style="font-weight:bold;color:var(--error-color)">480.24 ms</span>\n  Data Blocks Read from Disk: 1,000,000 blocks (Full Scan)`;
            metricSqlTime.textContent = '480.24 ms';
            metricSqlTime.style.color = 'var(--error-color)';
            metricSqlRows.textContent = '1,000,000 blocks';
            isSqlRunning = false;
          }
        }

        scanNext();
      }
    }, 400);
  }

  /* -------------------------------------------------------------
   * 5. Simulation 3: Concurrency Locking Sandbox
   * ------------------------------------------------------------- */
  const btnLockNone = document.getElementById('btn-lock-none');
  const btnLockOptimistic = document.getElementById('btn-lock-optimistic');
  const btnLockPessimistic = document.getElementById('btn-lock-pessimistic');
  const btnDeduct = document.getElementById('btn-concurrency-deduct');
  const timeline = document.getElementById('concurrency-timeline');
  const nodeT1 = document.getElementById('c-node-t1');
  const nodeT2 = document.getElementById('c-node-t2');
  const metricLockBalance = document.getElementById('metric-lock-balance');
  const metricLockSuccess = document.getElementById('metric-lock-success');

  let activeLockStrategy = 'optimistic';
  let accountBalance = 150;
  let deductRuns = 0;
  let deductSuccessCount = 0;

  if (btnLockNone) {
    btnLockNone.addEventListener('click', () => {
      activeLockStrategy = 'none';
      setLockBtnActive(btnLockNone);
      resetLockLogs();
    });
  }

  if (btnLockOptimistic) {
    btnLockOptimistic.addEventListener('click', () => {
      activeLockStrategy = 'optimistic';
      setLockBtnActive(btnLockOptimistic);
      resetLockLogs();
    });
  }

  if (btnLockPessimistic) {
    btnLockPessimistic.addEventListener('click', () => {
      activeLockStrategy = 'pessimistic';
      setLockBtnActive(btnLockPessimistic);
      resetLockLogs();
    });
  }

  function setLockBtnActive(activeBtn) {
    [btnLockNone, btnLockOptimistic, btnLockPessimistic].forEach(b => {
      if (b) b.classList.remove('active');
    });
    activeBtn.classList.add('active');
  }

  function resetLockLogs() {
    accountBalance = 150;
    deductRuns = 0;
    deductSuccessCount = 0;
    metricLockBalance.textContent = `$${accountBalance}`;
    metricLockSuccess.textContent = '0 / 0';
    timeline.innerHTML = '<div class="log-entry system">Account balance initialized to $150. Choose a locking strategy and trigger transaction.</div>';
    setNodeStatus(nodeT1, 'Idle');
    setNodeStatus(nodeT2, 'Idle');
  }

  function setNodeStatus(node, text, stateClass = '') {
    if (!node) return;
    node.className = `concurrency-node ${stateClass}`;
    node.querySelector('.node-action').textContent = text;
  }

  function logTimeline(text, typeClass = '') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${typeClass}`;
    entry.textContent = text;
    timeline.appendChild(entry);
    timeline.scrollTop = timeline.scrollHeight;
  }

  function initConcurrencySandbox() {
    resetLockLogs();
  }

  if (btnDeduct) {
    btnDeduct.addEventListener('click', () => {
      btnDeduct.disabled = true;
      timeline.innerHTML = '';
      logTimeline('Firing concurrent requests: T1 (Deduct $100) & T2 (Deduct $100) on Account Bal: $150', 'system');

      deductRuns += 2;

      if (activeLockStrategy === 'none') {
        // Race Condition double spend bug!
        setTimeout(() => {
          setNodeStatus(nodeT1, 'Reading Balance', 'active');
          logTimeline('[10ms] Thread 1 reads Account Balance: $150');
        }, 100);

        setTimeout(() => {
          setNodeStatus(nodeT2, 'Reading Balance', 'active');
          logTimeline('[30ms] Thread 2 reads Account Balance: $150 (Race condition: Reads dirty stale balance!)');
        }, 300);

        setTimeout(() => {
          setNodeStatus(nodeT1, 'Updating Balance', 'active');
          logTimeline('[60ms] Thread 1 deducts $100. Local calculation: 150 - 100 = 50');
        }, 600);

        setTimeout(() => {
          setNodeStatus(nodeT2, 'Updating Balance', 'active');
          logTimeline('[80ms] Thread 2 deducts $100. Local calculation: 150 - 100 = 50');
        }, 800);

        setTimeout(() => {
          accountBalance = 50; // Version isn't verified, both write 50 back
          metricLockBalance.textContent = `$${accountBalance}`;
          deductSuccessCount += 2;
          metricLockSuccess.textContent = `${deductSuccessCount} / ${deductRuns}`;

          setNodeStatus(nodeT1, 'Completed', 'success');
          setNodeStatus(nodeT2, 'Completed', 'success');

          logTimeline('[100ms] Thread 1 writes Balance: $50 back to database. SUCCESS.', 'success');
          logTimeline('[120ms] Thread 2 writes Balance: $50 back to database. SUCCESS.', 'success');
          logTimeline('[150ms] CRITICAL ERROR: Balance is $50, but total deductions were $200! Double spend transaction occurred due to un-locked thread concurrency.', 'error');
          btnDeduct.disabled = false;
        }, 1100);

      } else if (activeLockStrategy === 'optimistic') {
        // Optimistic locking (versioning retry)
        let balanceVersion = 1;

        setTimeout(() => {
          setNodeStatus(nodeT1, 'Reading Bal (v1)', 'active');
          logTimeline('[10ms] Thread 1 reads Account Balance: $150 (version: 1)');
        }, 100);

        setTimeout(() => {
          setNodeStatus(nodeT2, 'Reading Bal (v1)', 'active');
          logTimeline('[25ms] Thread 2 reads Account Balance: $150 (version: 1)');
        }, 250);

        setTimeout(() => {
          setNodeStatus(nodeT1, 'Writing Bal (v2)', 'active');
          logTimeline('[50ms] Thread 1 attempts update. Checking version in DB matches local (1 == 1)...');
        }, 500);

        setTimeout(() => {
          accountBalance = 50;
          balanceVersion = 2;
          metricLockBalance.textContent = `$${accountBalance}`;
          deductSuccessCount += 1;

          setNodeStatus(nodeT1, 'Success', 'success');
          logTimeline('[70ms] Thread 1 updates balance to $50 and version to 2. SUCCESS.', 'success');
        }, 700);

        setTimeout(() => {
          setNodeStatus(nodeT2, 'Writing Bal (v2)', 'active');
          logTimeline('[90ms] Thread 2 attempts update. Checking version in DB matches local (2 == 1)... Version mismatch! Write aborted.');
          setNodeStatus(nodeT2, 'Retrying', 'warning');
          logTimeline('[110ms] Thread 2 rolls back write. Executing transaction retry block...', 'warning');
        }, 900);

        setTimeout(() => {
          logTimeline('[130ms] Thread 2 retries: reads Account Balance: $50 (version: 2)');
          logTimeline('[150ms] Thread 2 attempts to deduct $100 from $50... Local calculation fails: Insufficient Funds!');
          setNodeStatus(nodeT2, 'Failed (Funds)', 'error');
          metricLockSuccess.textContent = `${deductSuccessCount} / ${deductRuns}`;
          logTimeline('[170ms] Thread 2 transaction aborted gracefully. Balance remains $50.', 'error');
          btnDeduct.disabled = false;
        }, 1400);

      } else if (activeLockStrategy === 'pessimistic') {
        // Pessimistic Write Locking (blocking queue)
        setTimeout(() => {
          setNodeStatus(nodeT1, 'Acquiring Lock', 'active');
          logTimeline('[10ms] Thread 1 requests exclusive pessimistic write lock on Account row...');
        }, 100);

        setTimeout(() => {
          setNodeStatus(nodeT1, 'Lock Acquired', 'success');
          logTimeline('[30ms] Thread 1 acquires lock. Thread 2 attempts lock acquisition...', 'success');
          setNodeStatus(nodeT2, 'Lock Blocked', 'warning');
          logTimeline('[50ms] Thread 2 lock blocked. Thread 2 enters WAIT queue (blocked)...', 'warning');
        }, 300);

        setTimeout(() => {
          logTimeline('[70ms] Thread 1 reads Account Balance: $150');
          logTimeline('[90ms] Thread 1 deducts $100 and updates Balance to $50');
        }, 600);

        setTimeout(() => {
          accountBalance = 50;
          metricLockBalance.textContent = `$${accountBalance}`;
          deductSuccessCount += 1;

          setNodeStatus(nodeT1, 'Success (Lock Rel)', 'success');
          logTimeline('[120ms] Thread 1 writes balance $50 to database. Releases lock.', 'success');
        }, 900);

        setTimeout(() => {
          setNodeStatus(nodeT2, 'Lock Acquired', 'active');
          logTimeline('[140ms] Lock released. Thread 2 acquires lock and resumes execution...', 'success');
        }, 1100);

        setTimeout(() => {
          logTimeline('[160ms] Thread 2 reads Account Balance: $50');
          logTimeline('[180ms] Thread 2 attempts deduction of $100 from $50... Rejected: Insufficient Funds!');
          setNodeStatus(nodeT2, 'Failed (Funds)', 'error');
          metricLockSuccess.textContent = `${deductSuccessCount} / ${deductRuns}`;
          logTimeline('[200ms] Thread 2 aborts and releases lock.', 'error');
          btnDeduct.disabled = false;
        }, 1400);
      }
    });
  }

  /* -------------------------------------------------------------
   * 6. Simulation 4: Circuit Breaker Dashboard
   * ------------------------------------------------------------- */
  const failureSlider = document.getElementById('breaker-failure-slider');
  const labelFailureVal = document.getElementById('label-failure-val');
  const btnBreakerPing = document.getElementById('btn-breaker-ping');
  const btnBreakerReset = document.getElementById('btn-breaker-reset');
  const metricBreakerState = document.getElementById('metric-breaker-state');
  const metricBreakerFallback = document.getElementById('metric-breaker-fallback');
  const gateEl = document.getElementById('breaker-gate');
  const gateLabel = document.getElementById('breaker-gate-label');
  const downstreamLatency = document.getElementById('downstream-latency-lbl');
  const breakerLogs = document.getElementById('breaker-logs');

  let failureThreshold = 10;
  let circuitState = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
  let consecutiveFailures = 0;
  let totalBreakerCalls = 0;
  let fallbackHitsCount = 0;
  let breakerTimer = null;

  if (failureSlider) {
    failureSlider.addEventListener('input', (e) => {
      failureThreshold = parseInt(e.target.value);
      labelFailureVal.textContent = `${failureThreshold}%`;
    });
  }

  function logBreaker(text, typeClass = '') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${typeClass}`;
    entry.textContent = text;
    breakerLogs.appendChild(entry);
    breakerLogs.scrollTop = breakerLogs.scrollHeight;
  }

  function setCircuitState(newState) {
    circuitState = newState;
    metricBreakerState.textContent = newState;

    // Remove previous classes
    gateEl.className = 'breaker-gate';

    if (newState === 'CLOSED') {
      gateEl.classList.add('closed');
      gateLabel.textContent = 'Gate Closed';
      metricBreakerState.style.color = 'var(--success-color)';
      consecutiveFailures = 0;
    } else if (newState === 'OPEN') {
      gateEl.classList.add('open');
      gateLabel.textContent = 'Gate Open (Tripped)';
      metricBreakerState.style.color = 'var(--error-color)';

      // Auto recovery timer (Half open in 5 seconds)
      if (breakerTimer) clearTimeout(breakerTimer);
      breakerTimer = setTimeout(() => {
        setCircuitState('HALF_OPEN');
        logBreaker('[Resilience4j System] Auto-recovery timer expired. Entering HALF-OPEN state. Testing downstream health...', 'warning');
      }, 5000);
    } else if (newState === 'HALF_OPEN') {
      gateEl.classList.add('half-open');
      gateLabel.textContent = 'Gate Half-Open';
      metricBreakerState.style.color = '#a07828';
    }
  }

  function initCircuitBreaker() {
    setCircuitState('CLOSED');
    totalBreakerCalls = 0;
    fallbackHitsCount = 0;
    metricBreakerFallback.textContent = '0%';
    breakerLogs.innerHTML = '<div class="log-entry system">[Circuit Breaker Initialized] CLOSED: downstream healthy. API Gateway calls pass downstream.</div>';
  }

  if (btnBreakerReset) {
    btnBreakerReset.addEventListener('click', () => {
      initCircuitBreaker();
    });
  }

  if (btnBreakerPing) {
    btnBreakerPing.addEventListener('click', () => {
      btnBreakerPing.disabled = true;
      totalBreakerCalls++;

      // Trigger animation on gateway api
      const apiGatewayNode = document.querySelector('.gateway-api');
      apiGatewayNode.classList.add('sending');
      setTimeout(() => apiGatewayNode.classList.remove('sending'), 200);

      logBreaker(`[API Request #${totalBreakerCalls}] Received call at API Gateway...`);

      if (circuitState === 'OPEN') {
        // Fast Fail immediately!
        setTimeout(() => {
          fallbackHitsCount++;
          const rate = Math.round((fallbackHitsCount / totalBreakerCalls) * 100);
          metricBreakerFallback.textContent = `${rate}%`;

          logBreaker(`[Fast Fail - 1ms] Circuit is OPEN! Blocking downstream request. Serving cached fallback response.`, 'error');
          logBreaker(`Response: {"status": 200, "data": "Cached Settlement Rates", "source": "Resilience4j Fallback"}`, 'success');

          btnBreakerPing.disabled = false;
        }, 150);

      } else {
        // Closed or Half-open: request goes downstream
        const isFailure = (Math.random() * 100) < failureThreshold;
        const latency = isFailure ? 2500 : 80;

        downstreamLatency.textContent = `${latency}ms latency`;
        if (isFailure) {
          downstreamLatency.style.color = 'var(--error-color)';
        } else {
          downstreamLatency.style.color = 'var(--text-muted)';
        }

        setTimeout(() => {
          if (isFailure) {
            consecutiveFailures++;
            logBreaker(`[Downstream Error - ${latency}ms] Service Timeout / 503 Service Unavailable.`, 'error');

            if (circuitState === 'CLOSED' && consecutiveFailures >= 3) {
              setCircuitState('OPEN');
              logBreaker(`[Resilience4j System] Consec failures reached 3. TRIPPING CIRCUIT BREAKER to OPEN state!`, 'error');
            } else if (circuitState === 'HALF_OPEN') {
              // Half open failure trips it back to open immediately
              setCircuitState('OPEN');
              logBreaker(`[Resilience4j System] Request failed during HALF-OPEN test. Tripping circuit back to OPEN state.`, 'error');
            }
          } else {
            consecutiveFailures = 0;
            logBreaker(`[Response Success - ${latency}ms] Downstream service returned settlement data.`, 'success');

            if (circuitState === 'HALF_OPEN') {
              setCircuitState('CLOSED');
              logBreaker(`[Resilience4j System] Test request succeeded! Circuit fully restored to CLOSED.`, 'success');
            }
          }

          const rate = Math.round((fallbackHitsCount / totalBreakerCalls) * 100);
          metricBreakerFallback.textContent = `${rate}%`;
          btnBreakerPing.disabled = false;
        }, 400); // Simulated delay
      }
    });
  }

  /* -------------------------------------------------------------
   * 7. Guided Tour Logic
   * ------------------------------------------------------------- */
  const btnStartTour = document.getElementById('btn-start-tour');
  let tourStep = 0;
  let tourOverlay = null;
  let tourCard = null;

  const tourSteps = [
    {
      title: "Personalize Your Theme",
      body: "Choose a visual tone that fits your preference. Sumer's portfolio features four custom organic themes: Sage Green, Terracotta Earth, Ocean Slate, and Oatmeal Minimalist. Watch the page change tone!",
      target: "#palette-picker",
      nextText: "Next"
    },
    {
      title: "Fintech Achievement Metrics",
      body: "Sumer's core achievements in low-latency processing (10K+ TPS, -15% SQL execution latency, and 20% Kafka stream boosts) are summarized here. Click these metrics anytime to load their corresponding lab simulators.",
      target: ".quick-stats-grid",
      nextText: "Next"
    },
    {
      title: "The Systems Engineering Lab",
      body: "Explore real-time backend simulations. Select a tab in the left sidebar to play with Kafka throughput streams, SQL index scans, transactional concurrent write locks, or Resilience4j circuit breakers.",
      target: ".lab-app-container",
      nextText: "Next"
    },
    {
      title: "Professional Work & Projects",
      body: "Walk through Sumer's work timeline and personal projects (including his concurrent distributed ledger banking engine). Expand on any role card to view the exact challenge, implementation details, and outcomes.",
      target: "#experience",
      nextText: "Next"
    },
    {
      title: "Technical Skills & Capabilities",
      body: "Inspect Sumer's technical stack: Java (11/17/21), Spring Boot, Apache Kafka, PostgreSQL, gRPC, and Docker. These represent the tools he uses to engineer low-latency, scalable microservices.",
      target: "#skills",
      nextText: "Next"
    },
    {
      title: "Awards & Recognitions",
      body: "Sumer's contributions are backed by key recognitions, including the Nomura Shining Star Award (Q3 2025) and leadership in driving Spring Boot architecture and mentoring junior developers.",
      target: ".awards-container",
      nextText: "Next"
    },
    {
      title: "You're All Set!",
      body: "Feel free to tweak failure threshold sliders, trigger concurrent deductions, or rebuild partitions. Let's build reliable systems!",
      target: null,
      nextText: "Explore Portfolio"
    }
  ];

  let themeCycleTimeout = null;
  let originalTheme = 'theme-sage';
  let isThemeSimulating = false;

  function runThemeSimulation() {
    const dropdown = document.getElementById('palette-dropdown');
    if (!dropdown) return;

    isThemeSimulating = true;

    // Show dropdown
    dropdown.classList.add('show');

    // Add visual pulse outline to SVG cutout border
    const outline = document.getElementById('tour-cutout-outline');
    if (outline) {
      outline.classList.add('tour-pulse-outline');
    }

    // Save original theme
    const activeItem = document.querySelector('.dropdown-item.active');
    if (activeItem) {
      originalTheme = activeItem.getAttribute('data-theme') || 'theme-sage';
    }

    const items = document.querySelectorAll('.dropdown-item');
    
    function applyThemeSim(themeName) {
      if (!isThemeSimulating) return;
      document.body.className = '';
      document.body.classList.add(themeName);
      
      // Update dropdown active state visually
      items.forEach(item => {
        if (item.getAttribute('data-theme') === themeName) {
          item.classList.add('active');
          const previewColor = item.style.getPropertyValue('--accent-preview');
          const currentDot = document.querySelector('.color-dot.current-color');
          const paletteLabel = document.querySelector('.palette-label');
          if (currentDot) currentDot.style.backgroundColor = previewColor;
          if (paletteLabel) paletteLabel.textContent = item.textContent.trim().replace('✔', '');
        } else {
          item.classList.remove('active');
        }
      });

      // Recalculate dimensions of the palette-picker since text length changed dynamically
      const picker = document.getElementById('palette-picker');
      if (picker) {
        positionTourCard(picker);
        updateTourBackdrop(picker);
      }
    }

    // Step-by-step timeout simulation
    themeCycleTimeout = setTimeout(() => {
      if (!isThemeSimulating) return;
      applyThemeSim('theme-terracotta');
      
      themeCycleTimeout = setTimeout(() => {
        if (!isThemeSimulating) return;
        applyThemeSim('theme-ocean');
        
        themeCycleTimeout = setTimeout(() => {
          if (!isThemeSimulating) return;
          applyThemeSim('theme-oatmeal');
          
          themeCycleTimeout = setTimeout(() => {
            if (!isThemeSimulating) return;
            // Restore original
            applyThemeSim(originalTheme);
            dropdown.classList.remove('show');

            // Remove pulse outline
            const outline = document.getElementById('tour-cutout-outline');
            if (outline) {
              outline.classList.remove('tour-pulse-outline');
            }
            isThemeSimulating = false;
          }, 1200);
        }, 1200);
      }, 1200);
    }, 1200);
  }

  function stopThemeSimulation() {
    isThemeSimulating = false;
    if (themeCycleTimeout) {
      clearTimeout(themeCycleTimeout);
      themeCycleTimeout = null;
    }
    const dropdown = document.getElementById('palette-dropdown');
    if (dropdown) {
      dropdown.classList.remove('show');
    }
    const outline = document.getElementById('tour-cutout-outline');
    if (outline) {
      outline.classList.remove('tour-pulse-outline');
    }
    // Restore original theme
    if (originalTheme) {
      document.body.className = '';
      document.body.classList.add(originalTheme);
      
      // Reset active item state
      const items = document.querySelectorAll('.dropdown-item');
      items.forEach(item => {
        if (item.getAttribute('data-theme') === originalTheme) {
          item.classList.add('active');
          const previewColor = item.style.getPropertyValue('--accent-preview');
          const currentDot = document.querySelector('.color-dot.current-color');
          const paletteLabel = document.querySelector('.palette-label');
          if (currentDot) currentDot.style.backgroundColor = previewColor;
          if (paletteLabel) paletteLabel.textContent = item.textContent.trim().replace('✔', '');
        } else {
          item.classList.remove('active');
        }
      });
    }
  }

  function injectTourHtml() {
    if (document.getElementById('tour-overlay')) {
      tourOverlay = document.getElementById('tour-overlay');
      tourCard = document.getElementById('tour-card');
      return;
    }

    // High-End SVG backdrop overlay (supports morphing rounded cutouts and accents)
    const svgOverlay = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgOverlay.setAttribute('id', 'tour-overlay');
    svgOverlay.className.baseVal = 'tour-overlay';
    svgOverlay.innerHTML = `
      <defs>
        <mask id="tour-mask">
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <rect id="tour-mask-cutout" x="0" y="0" width="0" height="0" rx="12" ry="12" fill="black" />
        </mask>
      </defs>
      <rect id="tour-backdrop-rect" x="0" y="0" width="100%" height="100%" fill="rgba(44, 42, 41, 0.45)" mask="url(#tour-mask)" />
      <rect id="tour-cutout-outline" x="0" y="0" width="0" height="0" rx="12" ry="12" fill="none" stroke="var(--accent-primary)" stroke-width="3" />
    `;
    document.body.appendChild(svgOverlay);
    tourOverlay = svgOverlay;

    // Tour Card dialog popover
    tourCard = document.createElement('div');
    tourCard.className = 'tour-card';
    tourCard.id = 'tour-card';

    tourCard.innerHTML = `
      <div class="tour-header">
        <span class="tour-step-indicator" id="tour-step-indicator">Step 1 of 7</span>
        <button class="tour-skip-btn" id="tour-skip-btn">Skip</button>
      </div>
      <h3 class="tour-title" id="tour-title">Tour Title</h3>
      <p class="tour-body" id="tour-body">Tour body text goes here.</p>
      <div class="tour-footer">
        <button class="tour-back-btn" id="tour-back-btn">Back</button>
        <button class="btn btn-primary btn-sm" id="tour-next-btn">Next</button>
      </div>
    `;

    document.body.appendChild(tourCard);

    // Add event listeners
    document.getElementById('tour-backdrop-rect').addEventListener('click', endTour);
    document.getElementById('tour-skip-btn').addEventListener('click', endTour);
    document.getElementById('tour-next-btn').addEventListener('click', handleTourNext);
    document.getElementById('tour-back-btn').addEventListener('click', handleTourBack);
  }

  function startTour() {
    injectTourHtml();
    tourStep = 0;
    tourOverlay.classList.add('active');

    // Pre-populate content of step 0 so there are no layout flashes or jumps when opening
    const step = tourSteps[tourStep];
    document.getElementById('tour-step-indicator').textContent = `Step ${tourStep + 1} of ${tourSteps.length}`;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-body').textContent = step.body;

    const nextBtn = document.getElementById('tour-next-btn');
    nextBtn.textContent = step.nextText;

    const backBtn = document.getElementById('tour-back-btn');
    backBtn.disabled = true;

    // Display it flex so bounding client rect can be measured, but keep it opacity 0 briefly
    tourCard.style.display = 'flex';

    // Position it immediately before animating fade/scale
    if (step.target) {
      const el = document.querySelector(step.target);
      if (el) {
        el.classList.add('tour-highlight-focus');
        positionTourCard(el);
        updateTourBackdrop(el);
        if (step.target === "#palette-picker") {
          runThemeSimulation();
        }
      }
    } else {
      positionTourCard(null);
      updateTourBackdrop(null);
    }

    // Small timeout to allow initial position to be set, then fade/scale in at the target location
    setTimeout(() => {
      tourCard.classList.add('active');
    }, 50);
  }

  function endTour() {
    stopThemeSimulation();
    if (tourOverlay) {
      tourOverlay.classList.remove('active');
    }
    if (tourCard) {
      tourCard.classList.remove('active');
      setTimeout(() => {
        tourCard.style.display = 'none';
      }, 200);
    }
    // Remove all highlights
    document.querySelectorAll('.tour-highlight-focus').forEach(el => {
      el.classList.remove('tour-highlight-focus');
    });
    localStorage.setItem('sumer_tour_completed', 'true');
  }

  function updateTourBackdrop(targetEl) {
    const cutout = document.getElementById('tour-mask-cutout');
    const outline = document.getElementById('tour-cutout-outline');
    if (!cutout || !outline) return;

    if (!targetEl) {
      // Hide mask cutout and border offscreen
      cutout.setAttribute('x', '-2000');
      cutout.setAttribute('y', '-2000');
      cutout.setAttribute('width', '0');
      cutout.setAttribute('height', '0');

      outline.setAttribute('x', '-2000');
      outline.setAttribute('y', '-2000');
      outline.setAttribute('width', '0');
      outline.setAttribute('height', '0');
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    const padding = 10;

    // Calculate viewport relative bounds
    const x = rect.left - padding;
    const y = rect.top - padding;
    const w = rect.width + padding * 2;
    const h = rect.height + padding * 2;

    cutout.setAttribute('x', x);
    cutout.setAttribute('y', y);
    cutout.setAttribute('width', w);
    cutout.setAttribute('height', h);

    outline.setAttribute('x', x);
    outline.setAttribute('y', y);
    outline.setAttribute('width', w);
    outline.setAttribute('height', h);
  }

  function positionTourCard(targetEl) {
    if (!tourCard) return;

    // Reset styles
    tourCard.style.left = '';
    tourCard.style.top = '';
    tourCard.style.transform = '';
    tourCard.className = 'tour-card active'; // Reset class list

    if (!targetEl) {
      // Center card on screen using position: fixed for modal-style steps
      tourCard.style.position = 'fixed';
      tourCard.style.left = '50%';
      tourCard.style.top = '50%';
      tourCard.style.transform = 'translate(-50%, -50%)';
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    const cardRect = tourCard.getBoundingClientRect();
    const margin = 20;

    // Determine vertical placement based on viewport space
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Check if the tooltip fits above or below in the viewport
    const fitsBelow = spaceBelow > cardRect.height + margin + 12;
    const fitsAbove = spaceAbove > cardRect.height + margin + 12;

    if (!fitsBelow && !fitsAbove) {
      // Fallback for massive sections (like lab app container or experience timeline)
      // Display the card as a floating fixed helper widget at the bottom-center of the screen
      tourCard.style.position = 'fixed';
      tourCard.classList.remove('arrow-up', 'arrow-down');

      const left = (window.innerWidth / 2) - (cardRect.width / 2);
      const top = window.innerHeight - cardRect.height - 24;

      tourCard.style.left = `${left}px`;
      tourCard.style.top = `${top}px`;
      return;
    }

    // Set position to absolute for standard target-anchored tooltip steps
    tourCard.style.position = 'absolute';

    // Target absolute coordinates in the page layout context
    const targetPageTop = rect.top + window.scrollY;
    const targetPageBottom = rect.bottom + window.scrollY;
    const targetPageLeft = rect.left + window.scrollX;

    // Centering the tour card horizontally on the target
    let left = targetPageLeft + (rect.width / 2) - (cardRect.width / 2);
    // Bound horizontally within page width viewport limits
    const minLeft = window.scrollX + 16;
    const maxLeft = window.scrollX + window.innerWidth - cardRect.width - 16;
    left = Math.max(minLeft, Math.min(left, maxLeft));

    let top = 0;
    if (fitsBelow) {
      // Place below target
      top = targetPageBottom + margin;
      tourCard.classList.add('arrow-up');
    } else {
      // Place above target
      top = targetPageTop - cardRect.height - margin;
      tourCard.classList.add('arrow-down');
    }

    // Clamp top to keep card within the viewport bounds (safety net)
    const minTop = window.scrollY + 16;
    const maxTop = window.scrollY + window.innerHeight - cardRect.height - 16;
    top = Math.max(minTop, Math.min(top, maxTop));

    // Compute pointer offset
    const targetCenterX = targetPageLeft + (rect.width / 2);
    let arrowLeft = targetCenterX - left;

    // Clamp the pointer arrow offset so it never slides over the rounded corners of the card
    const arrowMin = 24;
    const arrowMax = cardRect.width - 24;
    arrowLeft = Math.max(arrowMin, Math.min(arrowLeft, arrowMax));

    tourCard.style.setProperty('--arrow-left', `${arrowLeft}px`);

    tourCard.style.left = `${left}px`;
    tourCard.style.top = `${top}px`;
  }

  function showTourStep() {
    // Stop any active theme cycles on step change
    stopThemeSimulation();

    // Clear previous highlights
    document.querySelectorAll('.tour-highlight-focus').forEach(el => {
      el.classList.remove('tour-highlight-focus');
    });

    const step = tourSteps[tourStep];

    // Update contents
    document.getElementById('tour-step-indicator').textContent = `Step ${tourStep + 1} of ${tourSteps.length}`;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-body').textContent = step.body;

    const nextBtn = document.getElementById('tour-next-btn');
    nextBtn.textContent = step.nextText;

    const backBtn = document.getElementById('tour-back-btn');
    backBtn.disabled = tourStep === 0;

    // Apply highlight and scroll
    if (step.target) {
      const el = document.querySelector(step.target);
      if (el) {
        // Scroll target into view
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('tour-highlight-focus');

        // Position immediately (so it starts transitioning top/left and cutout SVG shape)
        positionTourCard(el);
        updateTourBackdrop(el);

        // If target is the theme selector, trigger visual simulation cycling
        if (step.target === "#palette-picker") {
          runThemeSimulation();
        }

        // Refresh calculations during smooth scrolling to adjust for settling
        setTimeout(() => {
          positionTourCard(el);
          updateTourBackdrop(el);
        }, 150);
        setTimeout(() => {
          positionTourCard(el);
          updateTourBackdrop(el);
        }, 500);
      }
    } else {
      // Center modal on screen if no target
      window.scrollTo({ top: 0, behavior: 'smooth' });
      positionTourCard(null);
      updateTourBackdrop(null);
    }
  }

  function handleTourNext() {
    if (tourStep < tourSteps.length - 1) {
      tourStep++;
      showTourStep();
    } else {
      endTour();
    }
  }

  function handleTourBack() {
    if (tourStep > 0) {
      tourStep--;
      showTourStep();
    }
  }

  // Trigger tour restart from header button
  if (btnStartTour) {
    btnStartTour.addEventListener('click', () => {
      startTour();
    });
  }

  // Track window resizing and scrolling to adjust coordinates on the fly
  window.addEventListener('resize', () => {
    if (tourOverlay && tourOverlay.classList.contains('active')) {
      const step = tourSteps[tourStep];
      const el = step.target ? document.querySelector(step.target) : null;
      positionTourCard(el);
      updateTourBackdrop(el);
    }
  });

  window.addEventListener('scroll', () => {
    if (tourOverlay && tourOverlay.classList.contains('active')) {
      const step = tourSteps[tourStep];
      const el = step.target ? document.querySelector(step.target) : null;
      if (el) {
        // Temporarily disable SVG transitions to avoid lag/jitter during manual scrolling
        const cutout = document.getElementById('tour-mask-cutout');
        const outline = document.getElementById('tour-cutout-outline');
        if (cutout) cutout.style.transition = 'none';
        if (outline) outline.style.transition = 'none';

        positionTourCard(el);
        updateTourBackdrop(el);

        if (cutout) {
          requestAnimationFrame(() => {
            cutout.style.transition = '';
          });
        }
        if (outline) {
          requestAnimationFrame(() => {
            outline.style.transition = '';
          });
        }
      }
    }
  }, { passive: true });

  // Auto start on first visit
  const tourCompleted = localStorage.getItem('sumer_tour_completed');
  if (!tourCompleted) {
    setTimeout(() => {
      startTour();
    }, 1200);
  }

  // Contact Form Submission Handling (Integrates Web3Forms client-side mailing API)
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  // To receive real emails to your inbox:
  // 1. Visit https://web3forms.com/ and request a free access key (takes 5 seconds, no registration).
  // 2. Set the VITE_WEB3FORMS_KEY environment variable or GitHub Secrets to your access key.
  const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || "";

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      const name = document.getElementById('contact-name').value;
      const email = document.getElementById('contact-email').value;
      const message = document.getElementById('contact-message').value;

      // Simulated local feedback mode if key is not configured
      if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          formStatus.textContent = 'Simulation: Message sent successfully! (Set VITE_WEB3FORMS_KEY in your .env or GitHub Secrets to receive real emails).';
          formStatus.className = 'form-status success';
          contactForm.reset();

          setTimeout(() => {
            formStatus.className = 'form-status';
            formStatus.textContent = '';
          }, 6000);
        }, 1000);
        return;
      }

      // Live Web3Forms submission
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: name,
          email: email,
          message: message,
          from_name: "Sumer Kumar Portfolio Contact",
          subject: `New Portfolio Message from ${name}`
        })
      })
        .then(response => {
          if (!response.ok) {
            throw new Error('Server returned network error');
          }
          return response.json();
        })
        .then(data => {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;

          if (data.success) {
            formStatus.textContent = 'Thank you! Your message has been sent successfully. Sumer will get back to you soon.';
            formStatus.className = 'form-status success';
            contactForm.reset();
          } else {
            formStatus.textContent = 'Oops! ' + (data.message || 'Something went wrong. Please try again.');
            formStatus.className = 'form-status error';
          }

          setTimeout(() => {
            formStatus.className = 'form-status';
            formStatus.textContent = '';
          }, 5000);
        })
        .catch(error => {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          formStatus.textContent = 'Error: Failed to connect to the email API. Please check your internet connection or email directly.';
          formStatus.className = 'form-status error';

          setTimeout(() => {
            formStatus.className = 'form-status';
            formStatus.textContent = '';
          }, 5000);
        });
    });
  }

  // Run initial setups
  initKafkaPipeline();
  initSqlOptimizer();
  initConcurrencySandbox();
  initCircuitBreaker();
});
