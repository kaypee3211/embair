#include <stdint.h>

typedef struct {
    float *array;
    int start;
    int tail;
    const int maxlen;
} ringBuffer;


int addLatLon(ringBuffer *c,float data);