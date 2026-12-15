#include <stdio.h>
#include <stdlib.h>
#include <math.h>
/* stdin: n m d, then n*d and m*d floats (binary). stdout: for each synth frame j the first real frame i on the best path */
int main(){int h[3];if(fread(h,4,3,stdin)!=3)return 1;int n=h[0],m=h[1],d=h[2];
float*a=malloc(sizeof(float)*n*d),*b=malloc(sizeof(float)*m*d);if(fread(a,4,(size_t)n*d,stdin)!=(size_t)n*d)return 1;if(fread(b,4,(size_t)m*d,stdin)!=(size_t)m*d)return 1;
float*D=malloc(sizeof(float)*(size_t)n*m);unsigned char*P=malloc((size_t)n*m);
for(int i=0;i<n;i++)for(int j=0;j<m;j++){float s=0;for(int k=0;k<d;k++){float x=a[i*d+k]-b[j*d+k];s+=x*x;}s=sqrtf(s);size_t c=(size_t)i*m+j;
 float best=1e30f;int p=0;if(i&&j){best=D[c-m-1]+2*s;p=0;}if(i&&D[c-m]+s<best){best=D[c-m]+s;p=1;}if(j&&D[c-1]+s<best){best=D[c-1]+s;p=2;}if(!i&&!j){best=s;p=0;}D[c]=best;P[c]=p;}
int*first=malloc(sizeof(int)*m);int i=n-1,j=m-1;while(1){first[j]=i;if(!i&&!j)break;int p=P[(size_t)i*m+j];if(p==0&&i&&j){i--;j--;}else if(p==1&&i)i--;else j--;}
for(int k=0;k<m;k++)printf("%d\n",first[k]);return 0;}
