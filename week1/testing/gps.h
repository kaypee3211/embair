#include <stdint.h>

typedef struct {
    float *array;
    int start;
    int tail;
    const int maxlen;
} ringBuffer;
typedef enum {
    BUFFER_OK = 0,
    BUFFER_FULL,
    BUFFER_EMPTY

} buffer_status;


//the arguemnt of this function is pointer on struct
int addLatLon(ringBuffer *c,float data);
int pushLatLon(ringBuffer *c);
int peekLatLon(ringBuffer *c, float *data);