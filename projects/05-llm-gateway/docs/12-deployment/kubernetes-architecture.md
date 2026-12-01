# Kubernetes Architecture

## 1. Purpose

Define Kubernetes resources and workload structure for production.

## 2. Kubernetes Resources

| Resource | Responsibility |
|---|---|
| Deployment | Gateway and Admin API replicas |
| Service | Stable internal endpoint |
| Ingress or Gateway API | External HTTP routing |
| ConfigMap | Non-secret config |
| Secret integration | Secret references or mounted data |
| HorizontalPodAutoscaler | Replica scaling |
| PodDisruptionBudget | Limit voluntary disruption |
| NetworkPolicy | Restrict pod communication |
| Job | Migration and maintenance tasks |
| ServiceAccount | Workload identity |
| StatefulSet | Stateful workloads only when necessary |

## 3. Preference

Prefer managed PostgreSQL and Redis initially rather than operating critical stateful systems inside the cluster.

## 4. Gateway Deployment Fragment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: gateway-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: gateway-api
  template:
    metadata:
      labels:
        app: gateway-api
    spec:
      serviceAccountName: gateway-api
      terminationGracePeriodSeconds: 60
      containers:
        - name: gateway-api
          image: registry.example.com/llm-gateway:1.0.0
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: "500m"
              memory: "512Mi"
            limits:
              cpu: "2"
              memory: "2Gi"
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 8080
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health/live
              port: 8080
            periodSeconds: 10
```

Use separate Deployments and Services for Admin API and Admin Web.

## 5. Workload Separation

1. Gateway API deployment.
2. Admin API deployment.
3. Admin Web deployment or static hosting.
4. Migration Job per release.
5. Outbox worker deployment.
6. Collector deployment or sidecar where justified.

## 6. Resource Policies

1. Requests and limits on all containers.
2. PodDisruptionBudgets for critical workloads.
3. NetworkPolicies restricting service access.
4. Dedicated ServiceAccounts.
5. Pod Security Standards.

## 7. Related Documents

- `health-checks-and-probes.md`
- `horizontal-scaling.md`
- `graceful-shutdown-and-stream-draining.md`
- `docs/11-security/container-and-infrastructure-security.md`
